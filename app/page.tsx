"use client";

import { Navbar } from "@/components/Navbar";
import { HeroQRGenerator } from "@/components/HeroQRGenerator";
import { Boxes } from "@/components/ui/boxes";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-700 flex flex-col">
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
                <main className="max-w-5xl w-full mx-auto px-6 pt-14 pb-20 md:pt-20">
                    <div className="max-w-2xl space-y-4 mb-10">
                        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-50 leading-[1.1]">
                            <span className="font-array text-8xl">QR codes</span> you can edit after printing.
                        </h1>
                        <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
                            Generate a custom QR code below and download it right away, or save it as a Dynamic RQ to change its destination URL or text anytime without reprinting.
                        </p>
                    </div>

                    <HeroQRGenerator />
                </main>
                <footer className="">
                    <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-zinc-500">
                        {/* <span>RQ Code</span> */}
                        <span>RQ Code © {new Date().getFullYear()}</span>
                    </div>
                </footer>
            </Boxes>

        </div>
    );
}
