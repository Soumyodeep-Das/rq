"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import {
    LayoutDashboard,
    QrCode,
    BarChart3,
    User,
    Settings,
    LogOut,
    X,
} from "lucide-react";
import { DashboardNavbar } from "./_components/navbar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, fetchUser, logout, loading } = useAuthStore();
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    const navItems = [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/manage", label: "Manage RQs", icon: QrCode },
        { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
        { href: "/dashboard/profile", label: "Profile", icon: User },
        { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ];

    async function handleLogout() {
        try {
            await logout();
            router.push("/login");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to logout");
        }
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-zinc-700">
            {/* Sidebar for Desktop */}
            <aside className="hidden md:flex flex-col w-60 bg-zinc-950 border-r border-zinc-800/80 fixed h-full z-20">
                <div className="px-6 border-b border-zinc-800/80 h-14 flex items-center">
                    <Link href="/" className="flex items-center gap-2.5 font-semibold text-base tracking-tight text-zinc-50">
                        <QrCode size={20} className="text-zinc-50" aria-hidden="true" />
                        <span>RQ Code</span>
                    </Link>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors",
                                    isActive
                                        ? "bg-zinc-800 text-zinc-50 border border-zinc-700/80 font-medium"
                                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                                )}
                            >
                                <Icon size={18} aria-hidden="true" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-3 border-t border-zinc-800/80">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-red-400 hover:bg-red-950/40 transition-colors font-medium cursor-pointer"
                    >
                        <LogOut size={18} aria-hidden="true" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 md:ml-60 flex flex-col min-h-screen bg-zinc-950">
                <DashboardNavbar
                    onMenuClick={() => setIsMobileMenuOpen(true)}
                    user={user}
                />

                <main className="flex-1 p-5 md:p-8 overflow-x-hidden">
                    <div className="max-w-6xl mx-auto">{children}</div>
                </main>
            </div>

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm">
                    <div className="fixed inset-y-0 left-0 w-3/4 max-w-xs bg-zinc-950 border-r border-zinc-800 shadow-2xl p-4 flex flex-col">
                        <div className="flex justify-between items-center h-12 mb-4 px-2">
                            <Link href="/" className="flex items-center gap-2.5 font-semibold text-base text-zinc-50">
                                <QrCode size={20} aria-hidden="true" />
                                <span>RQ Code</span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100"
                                aria-label="Close navigation menu"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <nav className="flex-1 space-y-1">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors",
                                            isActive
                                                ? "bg-zinc-800 text-zinc-50 border border-zinc-700/80 font-medium"
                                                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                                        )}
                                    >
                                        <Icon size={18} aria-hidden="true" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="pt-4 border-t border-zinc-800">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-red-400 hover:bg-red-950/40 transition-colors font-medium"
                            >
                                <LogOut size={18} aria-hidden="true" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
