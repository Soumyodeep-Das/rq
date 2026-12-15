"use client";

import { Menu } from "lucide-react";
import type { User } from "@/types";

interface DashboardNavbarProps {
    onMenuClick: () => void;
    user?: User | null;
}

export function DashboardNavbar({ onMenuClick, user }: DashboardNavbarProps) {
    return (
        <header className="flex h-14 items-center gap-4 border-b border-zinc-800/80 bg-zinc-950/90 px-6 backdrop-blur-md sticky top-0 z-10 w-full text-zinc-200">
            <button
                type="button"
                className="inline-flex md:hidden items-center justify-center rounded-lg text-sm font-medium transition-colors hover:bg-zinc-800 hover:text-zinc-50 h-9 w-9 -ml-2"
                onClick={onMenuClick}
            >
                <Menu size={18} />
                <span className="sr-only">Toggle Menu</span>
            </button>

            <div className="flex flex-1 items-center justify-end">
                {user && (
                    <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium leading-none text-zinc-100">
                                {user.name || "User"}
                            </p>
                            <p className="text-xs text-zinc-400 mt-0.5">{user.email}</p>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-100 font-semibold text-xs">
                            {user.email?.charAt(0).toUpperCase()}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
