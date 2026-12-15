"use client";

import { useEffect } from "react";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export const Navbar = () => {
    const { user, loading, fetchUser } = useAuthStore();

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    return (
        <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
            <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 font-semibold text-base tracking-tight text-zinc-50"
                >
                    <QrCode size={20} className="text-zinc-50" aria-hidden="true" />
                    <span>RQ Code</span>
                </Link>

                <nav aria-label="Primary" className="flex items-center gap-3">
                    {!loading && user ? (
                        <Link
                            href="/dashboard"
                            className="h-9 px-4 rounded-lg bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-sm font-medium inline-flex items-center transition-colors"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="h-9 px-3.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-100 inline-flex items-center transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/signup"
                                className="h-9 px-4 rounded-lg bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-sm font-medium inline-flex items-center transition-colors"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};
