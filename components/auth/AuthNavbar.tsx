"use client";
import Link from "next/link";
import { QrCode } from "lucide-react";

export const AuthNavbar = () => {
    return (
        <header className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
            <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 font-semibold text-base tracking-tight text-zinc-50"
                >
                    <QrCode size={20} className="text-zinc-50" aria-hidden="true" />
                    <span>RQ Code</span>
                </Link>
            </div>
        </header>
    );
};
