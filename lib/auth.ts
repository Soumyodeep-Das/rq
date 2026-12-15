import crypto from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import type { User } from "@/types";

const scryptAsync = promisify(crypto.scrypt);

export const SESSION_COOKIE_NAME = "rq_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Hashes a plaintext password using scrypt with a 16-byte random salt.
 */
export async function hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${salt}:${derived.toString("hex")}`;
}

/**
 * Verifies a plaintext password against a stored `salt:hash` string in constant time.
 */
export async function verifyPassword(
    password: string,
    storedHash: string
): Promise<boolean> {
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;

    const storedBuffer = Buffer.from(keyHex, "hex");
    const derivedBuffer = (await scryptAsync(password, salt, 64)) as Buffer;

    if (storedBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(storedBuffer, derivedBuffer);
}

function hashSessionToken(rawToken: string): string {
    return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Creates a database-backed session and sets an HTTP-only session cookie.
 */
export async function createSession(userId: string): Promise<void> {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

    await db.insert(sessions).values({
        userId,
        tokenHash,
        expiresAt,
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_TTL_SECONDS,
    });
}

/**
 * Resolves the currently authenticated user from the HTTP-only session cookie.
 */
export async function getCurrentUser(): Promise<User | null> {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const now = new Date();

    const rows = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            createdAt: users.createdAt,
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
        .limit(1);

    const row = rows[0];
    if (!row) return null;

    return {
        id: row.id,
        name: row.name,
        email: row.email,
        createdAt: row.createdAt.toISOString(),
    };
}

/**
 * Deletes the active session from PostgreSQL and clears the session cookie.
 */
export async function destroySession(): Promise<void> {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (rawToken) {
        const tokenHash = hashSessionToken(rawToken);
        await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    }

    cookieStore.delete(SESSION_COOKIE_NAME);
}
