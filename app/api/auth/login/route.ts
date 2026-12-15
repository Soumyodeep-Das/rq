import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
    createSession,
    isValidEmail,
    normalizeEmail,
    verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const rawEmail = typeof body?.email === "string" ? body.email : "";
        const password = typeof body?.password === "string" ? body.password : "";

        const email = normalizeEmail(rawEmail);

        if (!isValidEmail(email) || !password) {
            return NextResponse.json(
                { error: "Email and password are required." },
                { status: 400 }
            );
        }

        const [found] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (!found) {
            return NextResponse.json(
                { error: "Invalid email or password." },
                { status: 401 }
            );
        }

        const isMatch = await verifyPassword(password, found.passwordHash);
        if (!isMatch) {
            return NextResponse.json(
                { error: "Invalid email or password." },
                { status: 401 }
            );
        }

        await createSession(found.id);

        return NextResponse.json({
            user: {
                id: found.id,
                name: found.name,
                email: found.email,
                createdAt: found.createdAt.toISOString(),
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { error: "Unable to sign in. Check database configuration." },
            { status: 500 }
        );
    }
}
