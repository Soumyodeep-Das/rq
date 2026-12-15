"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Copy, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import StyledQRCode, { StyledQRCodeHandle } from "@/components/StyledQRCode";
import {
    QRStyleState,
    DotType,
    CornerSquareType,
} from "@/components/QRStyleControls";
import { useAuthStore } from "@/store/useAuthStore";
import { saveHeroDraft } from "@/lib/hero-draft";
import type { RQCode } from "@/types";

const INK_SWATCHES = [
    { label: "Obsidian", value: "#09090b" },
    { label: "Slate", value: "#334155" },
    { label: "Cobalt", value: "#1d4ed8" },
    { label: "Forest", value: "#047857" },
    { label: "Crimson", value: "#be123c" },
];

const DOT_OPTIONS: { label: string; value: DotType }[] = [
    { label: "Extra Rounded", value: "extra-rounded" },
    { label: "Dots", value: "dots" },
    { label: "Classy", value: "classy-rounded" },
    { label: "Square", value: "square" },
];

const CORNER_OPTIONS: { label: string; value: CornerSquareType }[] = [
    { label: "Rounded", value: "extra-rounded" },
    { label: "Square", value: "square" },
    { label: "Dot", value: "dot" },
];

export function HeroQRGenerator() {
    const router = useRouter();
    const { user } = useAuthStore();
    const qrRef = useRef<StyledQRCodeHandle>(null);

    const [contentType, setContentType] = useState<"url" | "text">("url");
    const [content, setContent] = useState("https://example.com");
    const [qrStyle, setQrStyle] = useState<QRStyleState>({
        dotsColor: "#09090b",
        dotsType: "extra-rounded",
        bgColor: "#ffffff",
        cornerType: "extra-rounded",
        cornerColor: "#09090b",
    });

    const [saving, setSaving] = useState(false);
    const [savedRQ, setSavedRQ] = useState<RQCode | null>(null);
    const [copied, setCopied] = useState(false);

    const origin =
        typeof window !== "undefined"
            ? window.location.origin
            : process.env.NEXT_PUBLIC_APP_URL || "https://rqcode.app";

    const dynamicUrl = savedRQ ? `${origin}/r/${savedRQ.slug}` : null;
    const qrPayload = dynamicUrl
        ? dynamicUrl
        : content.trim() || "https://example.com";

    const updateStyle = <K extends keyof QRStyleState>(
        key: K,
        value: QRStyleState[K]
    ) => {
        setQrStyle((prev) => ({
            ...prev,
            [key]: value,
            ...(key === "dotsColor" ? { cornerColor: value } : {}),
        }));
    };

    const handleSaveDynamic = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = content.trim();
        if (!trimmed) {
            toast.error("Please enter a URL or text first.");
            return;
        }

        if (!user) {
            saveHeroDraft({
                content: trimmed,
                contentType,
                qrOptions: qrStyle,
            });
            router.push("/signup?from=hero");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/rq", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: trimmed,
                    contentType,
                    qrOptions: JSON.stringify(qrStyle),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.error || "Failed to save dynamic QR code.");
                return;
            }
            setSavedRQ(data.rqCode);
            toast.success("Dynamic RQ saved. You can update its destination anytime.");
        } catch {
            toast.error("Could not save dynamic RQ.");
        } finally {
            setSaving(false);
        }
    };

    const handleCopyLink = async () => {
        if (!dynamicUrl) return;
        try {
            await navigator.clipboard.writeText(dynamicUrl);
            setCopied(true);
            toast.success("Link copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy link");
        }
    };

    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/85 backdrop-blur-md overflow-hidden shadow-2xl shadow-black/50">
            <div className="grid md:grid-cols-[1fr_340px]">
                {/* Left Pane: Input & Style Controls */}
                <form
                    onSubmit={handleSaveDynamic}
                    className="p-6 sm:p-8 flex flex-col justify-between gap-7"
                >
                    <div className="space-y-6">
                        {/* Mode Switcher */}
                        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                            <div
                                className="inline-flex rounded-lg bg-zinc-950 p-1 border border-zinc-800"
                                role="tablist"
                                aria-label="QR content type"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={contentType === "url"}
                                    onClick={() => {
                                        setContentType("url");
                                        if (savedRQ) setSavedRQ(null);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                        contentType === "url"
                                            ? "bg-zinc-800 text-zinc-50"
                                            : "text-zinc-400 hover:text-zinc-200"
                                    }`}
                                >
                                    URL
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={contentType === "text"}
                                    onClick={() => {
                                        setContentType("text");
                                        if (savedRQ) setSavedRQ(null);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                        contentType === "text"
                                            ? "bg-zinc-800 text-zinc-50"
                                            : "text-zinc-400 hover:text-zinc-200"
                                    }`}
                                >
                                    Text
                                </button>
                            </div>

                            <span className="text-xs font-mono text-zinc-500">
                                {savedRQ ? `/r/${savedRQ.slug}` : "Direct encode"}
                            </span>
                        </div>

                        {/* Content Input */}
                        <div className="space-y-2">
                            <label
                                htmlFor="hero-qr-content"
                                className="block text-sm font-medium text-zinc-200"
                            >
                                {contentType === "url" ? "Destination URL" : "Text content"}
                            </label>
                            {contentType === "url" ? (
                                <input
                                    id="hero-qr-content"
                                    name="content"
                                    type="text"
                                    inputMode="url"
                                    spellCheck={false}
                                    autoCapitalize="none"
                                    autoCorrect="off"
                                    value={content}
                                    onChange={(e) => {
                                        setContent(e.target.value);
                                        if (savedRQ) setSavedRQ(null);
                                    }}
                                    placeholder="https://your-site.com"
                                    className="w-full h-11 rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                                    required
                                />
                            ) : (
                                <textarea
                                    id="hero-qr-content"
                                    name="content"
                                    rows={3}
                                    value={content}
                                    onChange={(e) => {
                                        setContent(e.target.value);
                                        if (savedRQ) setSavedRQ(null);
                                    }}
                                    placeholder="Enter plain text, instructions, or contact details..."
                                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors resize-y"
                                    required
                                />
                            )}
                        </div>

                        {/* Style Controls */}
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-zinc-400">
                                        Foreground color
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {INK_SWATCHES.map((swatch) => {
                                            const active =
                                                qrStyle.dotsColor.toLowerCase() ===
                                                swatch.value.toLowerCase();
                                            return (
                                                <button
                                                    key={swatch.value}
                                                    type="button"
                                                    onClick={() =>
                                                        updateStyle("dotsColor", swatch.value)
                                                    }
                                                    aria-label={swatch.label}
                                                    title={swatch.label}
                                                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                                                        active
                                                            ? "ring-2 ring-zinc-100 ring-offset-2 ring-offset-zinc-900 border-transparent scale-105"
                                                            : "border-zinc-700 hover:scale-105"
                                                    }`}
                                                    style={{ backgroundColor: swatch.value }}
                                                />
                                            );
                                        })}
                                        <label
                                            title="Custom color"
                                            className="relative w-7 h-7 rounded-full border border-zinc-700 overflow-hidden cursor-pointer flex items-center justify-center bg-zinc-950 text-[10px] text-zinc-400 hover:border-zinc-500"
                                        >
                                            <span className="sr-only">Custom foreground color</span>
                                            +
                                            <input
                                                type="color"
                                                value={qrStyle.dotsColor}
                                                onChange={(e) =>
                                                    updateStyle("dotsColor", e.target.value)
                                                }
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-zinc-400">
                                        Card background
                                    </span>
                                    <div className="inline-flex rounded-lg bg-zinc-950 p-0.5 border border-zinc-800">
                                        <button
                                            type="button"
                                            onClick={() => updateStyle("bgColor", "#ffffff")}
                                            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                qrStyle.bgColor === "#ffffff"
                                                    ? "bg-zinc-800 text-zinc-50"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            }`}
                                        >
                                            Light
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                updateStyle("bgColor", "#18181b");
                                                if (qrStyle.dotsColor === "#09090b") {
                                                    updateStyle("dotsColor", "#fafafa");
                                                }
                                            }}
                                            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                qrStyle.bgColor !== "#ffffff"
                                                    ? "bg-zinc-800 text-zinc-50"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            }`}
                                        >
                                            Dark
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-zinc-400">
                                        Module pattern
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {DOT_OPTIONS.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => updateStyle("dotsType", opt.value)}
                                                className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                                                    qrStyle.dotsType === opt.value
                                                        ? "bg-zinc-800 border-zinc-600 text-zinc-50 font-medium"
                                                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-zinc-400">
                                        Corner markers
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {CORNER_OPTIONS.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => updateStyle("cornerType", opt.value)}
                                                className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                                                    qrStyle.cornerType === opt.value
                                                        ? "bg-zinc-800 border-zinc-600 text-zinc-50 font-medium"
                                                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save Dynamic CTA or Saved Result */}
                    {savedRQ && dynamicUrl ? (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-emerald-300">
                                    Dynamic RQ active — QR now encodes your short link
                                </span>
                                <Link
                                    href="/dashboard/manage"
                                    className="text-xs font-medium text-zinc-200 hover:text-white inline-flex items-center gap-1"
                                >
                                    Manage <ArrowRight size={12} />
                                </Link>
                            </div>
                            <div className="flex items-center gap-2">
                                <code className="flex-1 truncate rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-200 font-mono">
                                    {dynamicUrl}
                                </code>
                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className="h-8 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                                >
                                    {copied ? <Check size={13} /> : <Copy size={13} />}
                                    {copied ? "Copied" : "Copy"}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
                            <p className="text-xs text-zinc-400">
                                Save as a Dynamic RQ to edit the destination anytime without reprinting.
                            </p>
                            <button
                                type="submit"
                                disabled={saving}
                                className="h-10 px-5 rounded-xl bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                            >
                                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                {user ? "Save Dynamic RQ" : "Save & Make Editable"}
                            </button>
                        </div>
                    )}
                </form>

                {/* Right Pane: QR Stage */}
                <div className="bg-zinc-950/80 border-t md:border-t-0 md:border-l border-zinc-800 p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
                    <div className="w-full flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                        <span>Preview</span>
                        <span>{savedRQ ? "Dynamic Link" : "Live SVG"}</span>
                    </div>

                    <div
                        className="p-3 rounded-2xl border border-zinc-800 shadow-sm"
                        style={{ backgroundColor: qrStyle.bgColor }}
                    >
                        <StyledQRCode
                            qrRef={qrRef}
                            data={qrPayload}
                            width={216}
                            height={216}
                            showDownloads={false}
                            downloadName={savedRQ ? `rq-${savedRQ.slug}` : "rq-code"}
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

                    <div className="grid grid-cols-2 gap-2.5 w-full">
                        <button
                            type="button"
                            onClick={() => qrRef.current?.download("png")}
                            className="h-10 px-3 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <Download size={14} aria-hidden="true" />
                            PNG
                        </button>
                        <button
                            type="button"
                            onClick={() => qrRef.current?.download("svg")}
                            className="h-10 px-3 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <Download size={14} aria-hidden="true" />
                            SVG
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
