import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { rqCodes } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;
        const body = await request.json();

        const updates: Partial<{
            content: string;
            contentType: "url" | "text";
            isActive: boolean;
            qrOptions: string;
            updatedAt: Date;
        }> = {
            updatedAt: new Date(),
        };

        if (typeof body?.content === "string") {
            const trimmed = body.content.trim();
            if (!trimmed) {
                return NextResponse.json(
                    { error: "Content cannot be empty." },
                    { status: 400 }
                );
            }
            updates.content = trimmed;
        }

        if (body?.contentType === "url" || body?.contentType === "text") {
            updates.contentType = body.contentType;
        }

        if (typeof body?.isActive === "boolean") {
            updates.isActive = body.isActive;
        }

        if (typeof body?.qrOptions === "string") {
            updates.qrOptions = body.qrOptions;
        }

        const [updated] = await db
            .update(rqCodes)
            .set(updates)
            .where(and(eq(rqCodes.id, id), eq(rqCodes.userId, user.id)))
            .returning();

        if (!updated) {
            return NextResponse.json(
                { error: "RQ code not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            rqCode: {
                ...updated,
                createdAt: updated.createdAt.toISOString(),
                updatedAt: updated.updatedAt.toISOString(),
            },
        });
    } catch (error) {
        console.error("PATCH /api/rq/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to update RQ code." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;

        const deleted = await db
            .delete(rqCodes)
            .where(and(eq(rqCodes.id, id), eq(rqCodes.userId, user.id)))
            .returning({ id: rqCodes.id });

        if (deleted.length === 0) {
            return NextResponse.json(
                { error: "RQ code not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/rq/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to delete RQ code." },
            { status: 500 }
        );
    }
}
