"use client";

import { useState } from "react";
import StyledQRCode from "@/components/StyledQRCode";
import { Trash2, Copy, Edit, Wifi, WifiOff, Palette, Plus, Download, X } from "lucide-react";
import Link from "next/link";
import QRStyleControls, { QRStyleState, DotType, CornerSquareType } from "@/components/QRStyleControls";
import QRCodeStyling, { CornerDotType } from "qr-code-styling";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/useAuthStore";
import { useRQCodes, useDeleteRQ, useUpdateRQ } from "@/hooks/useRQCodes";
import { RQCode, QRStyleOptions } from "@/types";

const APP_URL =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

export default function ManageRQs() {
    const { user } = useAuthStore();
    const { rqCodes, isLoading } = useRQCodes(user?.id);
    const deleteMutation = useDeleteRQ();
    const updateMutation = useUpdateRQ();

    const [editingRq, setEditingRq] = useState<RQCode | null>(null);
    const [newContent, setNewContent] = useState("");

    const defaultQRStyle: QRStyleState = {
        dotsColor: "#09090b",
        dotsType: "extra-rounded",
        bgColor: "#ffffff",
        cornerType: "extra-rounded",
        cornerColor: "#09090b",
    };
    const [customizingRq, setCustomizingRq] = useState<RQCode | null>(null);
    const [qrStyle, setQrStyle] = useState<QRStyleState>(defaultQRStyle);

    async function handleDelete(id: string) {
        if (!confirm("Are you sure you want to delete this RQ Code?")) return;
        deleteMutation.mutate(id);
    }

    async function toggleActive(rq: RQCode) {
        updateMutation.mutate({
            id: rq.id,
            data: { isActive: !rq.isActive },
        });
    }

    async function handleUpdateContent(e: React.FormEvent) {
        e.preventDefault();
        if (!editingRq) return;

        updateMutation.mutate(
            {
                id: editingRq.id,
                data: { content: newContent },
            },
            {
                onSuccess: () => {
                    setEditingRq(null);
                    setNewContent("");
                },
            }
        );
    }

    async function handleSaveStyle() {
        if (!customizingRq) return;
        const qrOptions = JSON.stringify(qrStyle);

        updateMutation.mutate(
            {
                id: customizingRq.id,
                data: { qrOptions },
            },
            {
                onSuccess: () => {
                    setCustomizingRq(null);
                },
            }
        );
    }

    const openCustomizeModal = (rq: RQCode) => {
        setCustomizingRq(rq);
        if (rq.qrOptions) {
            try {
                const parsed = JSON.parse(rq.qrOptions);
                setQrStyle({ ...defaultQRStyle, ...parsed });
            } catch {
                setQrStyle(defaultQRStyle);
            }
        } else {
            setQrStyle(defaultQRStyle);
        }
    };

    const getQrStyle = (rq: RQCode): QRStyleOptions => {
        if (rq.qrOptions) {
            try {
                return JSON.parse(rq.qrOptions);
            } catch {
                return {};
            }
        }
        return {};
    };

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Copied to clipboard!");
        } catch (err) {
            console.error("Failed to copy:", err);
            toast.error("Failed to copy to clipboard");
        }
    };

    const openEditModal = (rq: RQCode) => {
        setEditingRq(rq);
        setNewContent(rq.content || "");
    };

    const handleQuickDownload = async (rq: RQCode) => {
        try {
            const style = getQrStyle(rq);
            const qr = new QRCodeStyling({
                width: 300,
                height: 300,
                type: "svg",
                data: `${APP_URL}/r/${rq.slug}`,
                margin: 10,
                imageOptions: {
                    hideBackgroundDots: true,
                    imageSize: 0.4,
                    margin: 10,
                    crossOrigin: "anonymous",
                },
                dotsOptions: {
                    color: style.dotsColor || "#09090b",
                    type: (style.dotsType || "extra-rounded") as DotType,
                },
                backgroundOptions: {
                    color: style.bgColor || "#ffffff",
                },
                cornersSquareOptions: {
                    type: (style.cornerType || "extra-rounded") as CornerSquareType,
                    color: style.cornerColor || style.dotsColor || "#09090b",
                },
                cornersDotOptions: {
                    type: "dot" as CornerDotType,
                    color: style.cornerColor || style.dotsColor || "#09090b",
                },
            });

            await qr.download({
                name: `rq-${rq.slug}`,
                extension: "png",
            });
            toast.success("Download started!");
        } catch (err) {
            console.error(err);
            toast.error("Failed to generate download");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                        Manage RQs
                    </h1>
                    <p className="text-zinc-400 text-sm mt-1">
                        View, customize, and edit your dynamic QR codes.
                    </p>
                </div>
                <Link
                    href="/dashboard/create"
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-sm font-semibold transition-colors w-full sm:w-auto"
                >
                    <Plus size={18} aria-hidden="true" />
                    Create New RQ
                </Link>
            </div>

            {isLoading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-5 flex flex-col gap-4"
                        >
                            <Skeleton className="w-full aspect-square rounded-xl bg-zinc-800" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-20 bg-zinc-800" />
                                <Skeleton className="h-5 w-3/4 bg-zinc-800" />
                                <Skeleton className="h-3 w-1/2 bg-zinc-800" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : rqCodes && rqCodes.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {rqCodes.map((rq) => {
                        const style = getQrStyle(rq);
                        const bgColor = style.bgColor || "#ffffff";
                        return (
                            <div
                                key={rq.id}
                                className={`group bg-zinc-900/60 rounded-2xl border flex flex-col overflow-hidden transition-colors ${
                                    rq.isActive
                                        ? "border-zinc-800 hover:border-zinc-600"
                                        : "border-zinc-800/60 opacity-70 grayscale"
                                }`}
                            >
                                <div className="p-5 flex-1 flex flex-col gap-4">
                                    <div
                                        className="p-4 rounded-xl border border-zinc-800 aspect-square flex items-center justify-center relative"
                                        style={{ backgroundColor: bgColor }}
                                    >
                                        <div className="w-full h-full max-w-[150px] flex items-center justify-center">
                                            <StyledQRCode
                                                data={`${APP_URL}/r/${rq.slug}`}
                                                width={240}
                                                height={240}
                                                showDownloads={false}
                                                className="w-full [&_svg]:w-full [&_svg]:h-auto"
                                                dotsOptions={{
                                                    color: style.dotsColor || "#09090b",
                                                    type: (style.dotsType || "extra-rounded") as DotType,
                                                }}
                                                backgroundOptions={{
                                                    color: bgColor,
                                                }}
                                                cornersSquareOptions={{
                                                    type: (style.cornerType || "extra-rounded") as CornerSquareType,
                                                    color: style.cornerColor || style.dotsColor || "#09090b",
                                                }}
                                            />
                                        </div>

                                        <div className="hidden md:flex absolute inset-0 bg-zinc-950/75 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-2 backdrop-blur-sm rounded-xl">
                                            <button
                                                type="button"
                                                onClick={() => copyToClipboard(`${APP_URL}/r/${rq.slug}`)}
                                                className="p-2.5 bg-zinc-100 text-zinc-950 rounded-lg hover:bg-white transition-colors cursor-pointer"
                                                title="Copy Link"
                                            >
                                                <Copy size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openCustomizeModal(rq)}
                                                className="p-2.5 bg-zinc-100 text-zinc-950 rounded-lg hover:bg-white transition-colors cursor-pointer"
                                                title="Customize & Download"
                                            >
                                                <Palette size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleQuickDownload(rq)}
                                                className="p-2.5 bg-zinc-100 text-zinc-950 rounded-lg hover:bg-white transition-colors cursor-pointer"
                                                title="Quick Download PNG"
                                            >
                                                <Download size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs text-zinc-400">
                                                /r/{rq.slug}
                                            </span>
                                            <span
                                                className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${
                                                    rq.isActive
                                                        ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/30"
                                                        : "bg-zinc-800 text-zinc-400 border-zinc-700"
                                                }`}
                                            >
                                                {rq.isActive ? "Active" : "Disabled"}
                                            </span>
                                        </div>
                                        <p
                                            className="text-sm font-medium text-zinc-100 line-clamp-2 break-all"
                                            title={rq.content}
                                        >
                                            {rq.content}
                                        </p>
                                        <div className="text-xs text-zinc-500 flex items-center gap-1.5">
                                            <span>{rq.scanCount} scans</span>
                                            <span>·</span>
                                            <span className="uppercase">{rq.contentType}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-950/50 flex justify-between items-center gap-1">
                                    <div className="flex items-center gap-1 md:hidden">
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(`${APP_URL}/r/${rq.slug}`)}
                                            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                            title="Copy Link"
                                            aria-label="Copy Link"
                                        >
                                            <Copy size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openCustomizeModal(rq)}
                                            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                            title="Customize"
                                            aria-label="Customize QR Code"
                                        >
                                            <Palette size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleQuickDownload(rq)}
                                            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                            title="Download PNG"
                                            aria-label="Download PNG"
                                        >
                                            <Download size={16} />
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => toggleActive(rq)}
                                        className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                        title={rq.isActive ? "Disable" : "Enable"}
                                        aria-label={rq.isActive ? "Disable" : "Enable"}
                                    >
                                        {rq.isActive ? <Wifi size={16} /> : <WifiOff size={16} />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(rq)}
                                        className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                        title="Edit Content"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(rq.id)}
                                        className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-12 text-center space-y-3">
                    <p className="text-zinc-300 font-medium">No RQ codes yet</p>
                    <p className="text-sm text-zinc-500">
                        Create your first dynamic QR code to start tracking scans and updating content anytime.
                    </p>
                </div>
            )}

            {/* Customization Modal */}
            {customizingRq && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-w-4xl w-full p-6 md:p-8 flex flex-col md:flex-row gap-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-zinc-950/80 rounded-xl p-6 border border-zinc-800">
                            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                                Live Preview
                            </h3>
                            <div
                                className="p-3 rounded-xl border border-zinc-800"
                                style={{ backgroundColor: qrStyle.bgColor }}
                            >
                                <StyledQRCode
                                    data={`${APP_URL}/r/${customizingRq.slug}`}
                                    width={240}
                                    height={240}
                                    downloadName={`rq-${customizingRq.slug}`}
                                    dotsOptions={{
                                        color: qrStyle.dotsColor,
                                        type: qrStyle.dotsType as DotType,
                                    }}
                                    backgroundOptions={{
                                        color: qrStyle.bgColor,
                                    }}
                                    cornersSquareOptions={{
                                        type: qrStyle.cornerType as CornerSquareType,
                                        color: qrStyle.cornerColor,
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex-1 space-y-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-semibold text-zinc-50">
                                        Customize QR Code
                                    </h2>
                                    <p className="text-sm font-mono text-zinc-400">
                                        /r/{customizingRq.slug}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setCustomizingRq(null)}
                                    className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                                    aria-label="Close modal"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <QRStyleControls style={qrStyle} onChange={setQrStyle} />

                            <div className="pt-4 border-t border-zinc-800">
                                <button
                                    type="button"
                                    onClick={handleSaveStyle}
                                    disabled={updateMutation.isPending}
                                    className="w-full h-11 rounded-xl bg-zinc-50 hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {updateMutation.isPending ? "Saving..." : "Save Style Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Content Modal */}
            {editingRq && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-zinc-50">
                                    Edit RQ Content
                                </h3>
                                <p className="text-sm text-zinc-400 font-mono mt-0.5">
                                    /r/{editingRq.slug}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingRq(null)}
                                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 cursor-pointer"
                                aria-label="Close modal"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateContent} className="space-y-4">
                            <div className="space-y-2">
                                <label
                                    htmlFor="edit-rq-content"
                                    className="text-sm font-medium text-zinc-200 block"
                                >
                                    {editingRq.contentType === "url" ? "Destination URL" : "Text Content"}
                                </label>
                                {editingRq.contentType === "url" ? (
                                    <input
                                        id="edit-rq-content"
                                        type="url"
                                        required
                                        value={newContent}
                                        onChange={(e) => setNewContent(e.target.value)}
                                        className="flex h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-base sm:text-sm text-zinc-100 focus:outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                                    />
                                ) : (
                                    <textarea
                                        id="edit-rq-content"
                                        required
                                        rows={4}
                                        value={newContent}
                                        onChange={(e) => setNewContent(e.target.value)}
                                        className="flex w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-base sm:text-sm text-zinc-100 focus:outline-none focus:border-zinc-500 resize-y placeholder:text-zinc-600"
                                    />
                                )}
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingRq(null)}
                                    className="flex-1 h-10 rounded-xl border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 font-medium text-sm transition-colors text-zinc-200 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updateMutation.isPending}
                                    className="flex-1 h-10 rounded-xl bg-zinc-50 hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
