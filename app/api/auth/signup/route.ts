import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
    createSession,
    hashPassword,
    isValidEmail,
    normalizeEmail,
} from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const rawEmail = typeof body?.email === "string" ? body.email : "";
        const password = typeof body?.password === "string" ? body.password : "";

        const email = normalizeEmail(rawEmail);

        if (!name || name.length < 2) {
            return NextResponse.json(
                { error: "Please enter your name (at least 2 characters)." },
                { status: 400 }
            );
        }

        if (!isValidEmail(email)) {
            return NextResponse.json(
                { error: "Please enter a valid email address." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { error: "Password must be at least 8 characters long." },
                { status: 400 }
            );
        }

        const existing = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (existing.length > 0) {
            return NextResponse.json(
                { error: "An account with this email already exists." },
                { status: 409 }
            );
        }

        const passwordHash = await hashPassword(password);

        const [created] = await db
            .insert(users)
            .values({
                name,
                email,
                passwordHash,
            })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                createdAt: users.createdAt,
            });

        await createSession(created.id);

        return NextResponse.json(
            {
                user: {
                    id: created.id,
                    name: created.name,
                    email: created.email,
                    createdAt: created.createdAt.toISOString(),
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Signup error:", error);
        return NextResponse.json(
            { error: "Unable to create account. Check database configuration." },
            { status: 500 }
        );
    }
}
