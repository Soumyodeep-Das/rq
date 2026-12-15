import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/db";
import { rqCodes } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const rows = await db
            .select()
            .from(rqCodes)
            .where(eq(rqCodes.userId, user.id))
            .orderBy(desc(rqCodes.createdAt));

        return NextResponse.json({
            rqCodes: rows.map((row) => ({
                ...row,
                createdAt: row.createdAt.toISOString(),
                updatedAt: row.updatedAt.toISOString(),
            })),
        });
    } catch (error) {
        console.error("GET /api/rq error:", error);
        return NextResponse.json(
            { error: "Failed to fetch RQ codes." },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const content = typeof body?.content === "string" ? body.content.trim() : "";
        const contentType = body?.contentType === "text" ? "text" : "url";
        const qrOptions =
            typeof body?.qrOptions === "string"
                ? body.qrOptions
                : JSON.stringify(body?.qrOptions ?? {});

        if (!content) {
            return NextResponse.json(
                { error: "Content is required." },
                { status: 400 }
            );
        }

        if (contentType === "url") {
            const candidate = /^https?:\/\//i.test(content)
                ? content
                : `https://${content}`;
            try {
                const parsed = new URL(candidate);
                if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                    return NextResponse.json(
                        { error: "URL must use http or https." },
                        { status: 400 }
                    );
                }
            } catch {
                return NextResponse.json(
                    { error: "Please provide a valid URL." },
                    { status: 400 }
                );
            }
        }

        const slug = nanoid(6);

        const [created] = await db
            .insert(rqCodes)
            .values({
                userId: user.id,
                slug,
                content,
                contentType,
                isActive: true,
                scanCount: 0,
                qrOptions,
            })
            .returning();

        return NextResponse.json(
            {
                rqCode: {
                    ...created,
                    createdAt: created.createdAt.toISOString(),
                    updatedAt: created.updatedAt.toISOString(),
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/rq error:", error);
        return NextResponse.json(
            { error: "Failed to create RQ code." },
            { status: 500 }
        );
    }
}
