"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useRQCodes } from "@/hooks/useRQCodes";
import { Activity, QrCode, Zap, Plus } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Dashboard() {
    const { user } = useAuthStore();
    const { rqCodes, isLoading } = useRQCodes(user?.id);

    const stats = useMemo(() => {
        const docs = rqCodes ?? [];
        const totalScans = docs.reduce((acc, doc) => acc + (doc.scanCount || 0), 0);
        return {
            total: docs.length,
            active: docs.filter((d) => d.isActive).length,
            totalScans,
        };
    }, [rqCodes]);

    if (!user || isLoading) {
        return (
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48 bg-zinc-800" />
                        <Skeleton className="h-4 w-64 bg-zinc-800" />
                    </div>
                    <Skeleton className="h-10 w-36 rounded-xl bg-zinc-800" />
                </div>
                <div className="grid gap-5 sm:grid-cols-3">
                    {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-2xl bg-zinc-800" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                        Overview
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1">
                        Welcome back, {user.name || user.email}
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

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-100 flex items-center justify-center">
                        <QrCode size={20} aria-hidden="true" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-zinc-400">Total RQs</p>
                        <h2 className="text-2xl font-semibold text-zinc-50 mt-0.5">
                            {stats.total}
                        </h2>
                    </div>
                </div>

                <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-zinc-800 border border-zinc-700 text-emerald-400 flex items-center justify-center">
                        <Zap size={20} aria-hidden="true" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-zinc-400">Active Codes</p>
                        <h2 className="text-2xl font-semibold text-zinc-50 mt-0.5">
                            {stats.active}
                        </h2>
                    </div>
                </div>

                <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-zinc-800 border border-zinc-700 text-sky-400 flex items-center justify-center">
                        <Activity size={20} aria-hidden="true" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-zinc-400">Total Scans</p>
                        <h2 className="text-2xl font-semibold text-zinc-50 mt-0.5">
                            {stats.totalScans}
                        </h2>
                    </div>
                </div>
            </div>

            <div className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-base text-zinc-100">
                        Recent RQ Codes
                    </h3>
                    <Link
                        href="/dashboard/manage"
                        className="text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
                    >
                        Manage all
                    </Link>
                </div>
                {rqCodes && rqCodes.length > 0 ? (
                    <div className="divide-y divide-zinc-800/80">
                        {rqCodes.slice(0, 5).map((rq) => (
                            <div
                                key={rq.id}
                                className="py-3.5 flex items-center justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-zinc-100 truncate">
                                        {rq.content}
                                    </p>
                                    <p className="text-xs text-zinc-500 font-mono mt-0.5">
                                        /r/{rq.slug} · {rq.contentType.toUpperCase()}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-medium text-zinc-100">
                                        {rq.scanCount} scans
                                    </p>
                                    <p
                                        className={cn(
                                            "text-xs mt-0.5",
                                            rq.isActive ? "text-emerald-400" : "text-zinc-500"
                                        )}
                                    >
                                        {rq.isActive ? "Active" : "Disabled"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-zinc-500">
                        <Activity className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">
                            No RQ codes yet. Create your first dynamic code to get started.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
