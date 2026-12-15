"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useRQCodes } from "@/hooks/useRQCodes";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export default function Analytics() {
    const { user } = useAuthStore();
    const { rqCodes, isLoading } = useRQCodes(user?.id);

    const rqData = useMemo(() => {
        if (!rqCodes) return [];
        return [...rqCodes]
            .sort((a, b) => (b.scanCount || 0) - (a.scanCount || 0))
            .slice(0, 5)
            .map((doc) => ({
                name: `/${doc.slug}`,
                scans: doc.scanCount,
                fullSlug: doc.slug,
            }));
    }, [rqCodes]);

    if (!user || isLoading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7">
                    <Skeleton className="md:col-span-2 lg:col-span-4 h-[400px] rounded-2xl bg-zinc-800" />
                    <Skeleton className="md:col-span-2 lg:col-span-3 h-[400px] rounded-2xl bg-zinc-800" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
                    Analytics
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                    Scan activity across your top-performing RQ codes.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="md:col-span-2 lg:col-span-4 bg-zinc-900/60 border-zinc-800 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-zinc-50 text-lg">
                            Top Performing RQs
                        </CardTitle>
                        <CardDescription className="text-zinc-400">
                            Your content with the most engagement.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px] w-full">
                            {rqData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={rqData}>
                                        <XAxis
                                            dataKey="name"
                                            stroke="#71717a"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis
                                            stroke="#71717a"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            allowDecimals={false}
                                        />
                                        <Tooltip
                                            cursor={{ fill: "rgba(161, 161, 170, 0.08)" }}
                                            contentStyle={{
                                                borderRadius: "12px",
                                                border: "1px solid #27272a",
                                                backgroundColor: "#18181b",
                                                color: "#fafafa",
                                            }}
                                        />
                                        <Bar
                                            dataKey="scans"
                                            fill="#fafafa"
                                            radius={[6, 6, 0, 0]}
                                            barSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
                                    No scan data available yet.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2 lg:col-span-3 bg-zinc-900/60 border-zinc-800 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-zinc-50 text-lg">
                            Activity Summary
                        </CardTitle>
                        <CardDescription className="text-zinc-400">
                            Quick insights into your performance.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-5">
                            {rqData.slice(0, 3).map((item, index) => (
                                <div
                                    key={item.fullSlug}
                                    className="flex items-center justify-between py-2 border-b border-zinc-800/80 last:border-0"
                                >
                                    <div className="space-y-1">
                                        <p className="text-sm font-mono font-medium text-zinc-100">
                                            {item.name}
                                        </p>
                                        <p className="text-xs text-zinc-400">
                                            {item.scans} total scans
                                        </p>
                                    </div>
                                    <div className="font-mono text-xs px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-200">
                                        #{index + 1}
                                    </div>
                                </div>
                            ))}
                            {rqData.length === 0 && (
                                <div className="text-zinc-500 text-sm">
                                    No activity to show.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
