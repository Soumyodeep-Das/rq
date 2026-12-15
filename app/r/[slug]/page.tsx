import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { rqCodes } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function RedirectPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    if (!slug) {
        return <ErrorState message="Invalid RQ Code" />;
    }

    let rqCode: typeof rqCodes.$inferSelect | null = null;

    try {
        const rows = await db
            .select()
            .from(rqCodes)
            .where(eq(rqCodes.slug, slug))
            .limit(1);

        const doc = rows[0];
        if (!doc) {
            return <ErrorState message="RQ Code not found" />;
        }

        if (!doc.isActive) {
            return <ErrorState message="This RQ Code has been disabled by the owner" />;
        }

        rqCode = doc;

        await db
            .update(rqCodes)
            .set({
                scanCount: sql`${rqCodes.scanCount} + 1`,
                updatedAt: new Date(),
            })
            .where(eq(rqCodes.id, doc.id));
    } catch (err) {
        console.error(err);
        return <ErrorState message="An error occurred while resolving the RQ Code" />;
    }

    if (rqCode.contentType === "url") {
        let url = rqCode.content.trim();
        if (!/^https?:\/\//i.test(url)) {
            url = "https://" + url;
        }
        try {
            const parsed = new URL(url);
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                return <ErrorState message="Unsupported redirect protocol" />;
            }
        } catch {
            return <ErrorState message="Invalid destination URL" />;
        }
        redirect(url);
    }

    return (
        <div className="min-h-dvh flex items-center justify-center bg-zinc-950 p-6">
            <div className="max-w-2xl w-full bg-zinc-900/80 rounded-2xl border border-zinc-800 p-8 md:p-10 shadow-2xl shadow-black/50 space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                        Dynamic Text Content
                    </span>
                    <span className="text-xs font-mono text-zinc-500">
                        /r/{rqCode.slug}
                    </span>
                </div>
                <p className="whitespace-pre-wrap text-base md:text-lg text-zinc-100 leading-relaxed break-words">
                    {rqCode.content}
                </p>
                <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                    <span>Powered by RQ Code</span>
                    <Link href="/" className="hover:text-zinc-300 transition-colors">
                        Create your own
                    </Link>
                </div>
            </div>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <div className="flex min-h-dvh items-center justify-center bg-zinc-950 p-6">
            <div className="max-w-md w-full bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                <div className="w-14 h-14 bg-red-950/60 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center mx-auto">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" x2="12" y1="8" y2="12" />
                        <line x1="12" x2="12.01" y1="16" y2="16" />
                    </svg>
                </div>
                <h1 className="text-xl font-semibold text-zinc-50">{message}</h1>
                <p className="text-sm text-zinc-400">
                    The link you are trying to access is invalid or currently unavailable.
                </p>
            </div>
        </div>
    );
}
