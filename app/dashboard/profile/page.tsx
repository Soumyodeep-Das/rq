"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/useAuthStore";

export default function Profile() {
    const { user } = useAuthStore();

    if (!user) {
        return (
            <div className="max-w-2xl space-y-6">
                <Skeleton className="h-8 w-48 bg-zinc-800" />
                <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 space-y-4">
                    <div className="flex items-center gap-4 pb-4 border-b border-zinc-800">
                        <Skeleton className="w-16 h-16 rounded-full bg-zinc-800" />
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-32 bg-zinc-800" />
                            <Skeleton className="h-4 w-48 bg-zinc-800" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl space-y-6">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                Your Profile
            </h1>

            <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-5 border-b border-zinc-800 text-center sm:text-left">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-100 text-2xl font-semibold flex items-center justify-center">
                        {user.email?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-50">
                            {user.name || "User"}
                        </h2>
                        <p className="text-sm text-zinc-400">{user.email}</p>
                    </div>
                </div>

                <dl className="space-y-4">
                    <div>
                        <dt className="text-xs font-medium text-zinc-400">User ID</dt>
                        <dd className="font-mono text-sm bg-zinc-950 p-3 rounded-xl border border-zinc-800 mt-1.5 text-zinc-300 break-all">
                            {user.id}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-zinc-400">
                            Registration Date
                        </dt>
                        <dd className="text-sm mt-1 text-zinc-200">
                            {new Date(user.createdAt).toLocaleDateString()}
                        </dd>
                    </div>
                </dl>
            </div>
        </div>
    );
}
