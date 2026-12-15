"use client";

import { Navbar } from "@/components/Navbar";
import { HeroQRGenerator } from "@/components/HeroQRGenerator";
import { Boxes } from "@/components/ui/boxes";

export default function LandingPage() {
    return (
        <div className="min-h-dvh bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-700 flex flex-col overflow-x-clip">
            <Navbar />

            <Boxes
                className="flex-1 flex flex-col"
                activity={2}
                color="#71717a"
                // colors={["#38bdf8", "#818cf8", "#2dd4bf", "#a78bfa"]}
                colors={["#D3D3D3", "#C0C0C0", "#808080", "#36454F"]}
                fade="top"
                lift={0.65}
                opacity={0.75}
                size={64}
                tint={0.85}
            >
                <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-14 sm:pb-16 md:pt-20">
                    <div className="max-w-2xl space-y-3 sm:space-y-4 mb-8 sm:mb-10">
                        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-50 leading-[1.1]">
                            <span className="font-array text-[42px] sm:text-7xl lg:text-8xl leading-[0.95] inline-block">
                                QR codes
                            </span>{" "}
                            you can edit after printing.
                        </h1>
                        <p className="text-sm sm:text-lg text-zinc-400 leading-relaxed">
                            Generate a custom QR code below and download it right away, or save it as a Dynamic RQ to change its destination URL or text anytime without reprinting.
                        </p>
                    </div>

                    <HeroQRGenerator />
                </main>
                <footer className="pb-6 pt-2">
                    <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-zinc-500">
                        {/* <span>RQ Code</span> */}
                        <span>RQ Code © {new Date().getFullYear()}</span>
                    </div>
                </footer>
            </Boxes>

        </div>
    );
}
