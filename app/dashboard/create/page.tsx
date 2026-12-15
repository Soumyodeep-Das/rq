"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import QRStyleControls, { QRStyleState } from "@/components/QRStyleControls";
import StyledQRCode from "@/components/StyledQRCode";
import { Loader2, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useCreateRQ } from "@/hooks/useRQCodes";
import { toast } from "sonner";

export default function CreateRQ() {
    const { user } = useAuthStore();
    const createMutation = useCreateRQ();
    const [content, setContent] = useState("");
    const [contentType, setContentType] = useState<"url" | "text">("url");
    const [error, setError] = useState("");

    const [qrStyle, setQrStyle] = useState<QRStyleState>({
        dotsColor: "#09090b",
        dotsType: "extra-rounded",
        bgColor: "#ffffff",
        cornerType: "extra-rounded",
        cornerColor: "#09090b",
    });

    const router = useRouter();

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        if (!user) {
            setError("You must be logged in to create a code");
            return;
        }

        try {
            await createMutation.mutateAsync({
                content,
                contentType,
                qrOptions: JSON.stringify(qrStyle),
            });
            toast.success("RQ Code created!");
            router.push("/dashboard/manage");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create RQ Code");
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-zinc-100 cursor-pointer"
                    aria-label="Go back"
                >
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
                        Create New RQ
                    </h1>
                    <p className="text-sm text-zinc-400">
                        Set up your variable content and QR style.
                    </p>
                </div>
            </div>

            <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
                <div className="order-2 lg:order-1 lg:sticky lg:top-20">
                    <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 flex flex-col items-center justify-center gap-5">
                        <div
                            className="p-3 rounded-2xl border border-zinc-800 shadow-sm"
                            style={{ backgroundColor: qrStyle.bgColor }}
                        >
                            <StyledQRCode
                                data={content || "https://example.com"}
                                width={220}
                                height={220}
                                dotsOptions={{
                                    color: qrStyle.dotsColor,
                                    type: qrStyle.dotsType,
                                }}
                                backgroundOptions={{
                                    color: qrStyle.bgColor,
                                }}
                                cornersSquareOptions={{
                                    type: qrStyle.cornerType,
                                    color: qrStyle.cornerColor,
                                }}
                            />
                        </div>
                        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                            Live Preview
                        </p>
                    </div>
                </div>

                <div className="order-1 lg:order-2">
                    <div className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-6 sm:p-8">
                        {error && (
                            <div
                                role="alert"
                                className="mb-6 p-3.5 rounded-xl bg-red-950/60 border border-red-500/30 text-red-300 text-sm font-medium"
                            >
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="space-y-8">
                            <div className="space-y-4">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2">
                                    1. Content
                                </h2>

                                <div className="space-y-2">
                                    <span className="text-xs font-medium text-zinc-400 block">
                                        Content Type
                                    </span>
                                    <div className="inline-flex rounded-lg bg-zinc-950 p-1 border border-zinc-800">
                                        <button
                                            type="button"
                                            onClick={() => setContentType("url")}
                                            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                contentType === "url"
                                                    ? "bg-zinc-800 text-zinc-50"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            }`}
                                        >
                                            URL Redirect
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setContentType("text")}
                                            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                contentType === "text"
                                                    ? "bg-zinc-800 text-zinc-50"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            }`}
                                        >
                                            Plain Text
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="create-rq-content"
                                        className="text-sm font-medium text-zinc-200 block"
                                    >
                                        {contentType === "url" ? "Destination URL" : "Text Content"}
                                    </label>
                                    {contentType === "url" ? (
                                        <input
                                            id="create-rq-content"
                                            name="content"
                                            type="url"
                                            required
                                            placeholder="https://example.com"
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            className="flex h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-base sm:text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                                        />
                                    ) : (
                                        <textarea
                                            id="create-rq-content"
                                            name="content"
                                            required
                                            placeholder="Enter your message here..."
                                            rows={4}
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            className="flex w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-base sm:text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors resize-y"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2">
                                    2. Custom Style
                                </h2>
                                <div className="bg-zinc-950/60 p-5 rounded-xl border border-zinc-800">
                                    <QRStyleControls style={qrStyle} onChange={setQrStyle} />
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 h-11 px-4 rounded-xl text-sm font-medium bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 transition-colors text-zinc-200 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createMutation.isPending}
                                    className="flex-1 h-11 px-4 rounded-xl text-sm font-semibold text-zinc-950 bg-zinc-50 hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex justify-center items-center gap-2 cursor-pointer"
                                >
                                    {createMutation.isPending ? (
                                        <Loader2 className="animate-spin w-4 h-4" />
                                    ) : (
                                        "Create RQ Code"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
