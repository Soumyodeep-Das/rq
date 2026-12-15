import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "RQ Code — QR codes you can edit after printing.";
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
    let arrayFontData: Buffer | null = null;
    try {
        arrayFontData = await readFile(
            join(process.cwd(), "public/assets/Array-SemiboldWide.otf")
        );
    } catch {
        arrayFontData = null;
    }

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "#09090b",
                    color: "#fafafa",
                    display: "flex",
                    position: "relative",
                    overflow: "hidden",
                    padding: "60px 68px",
                    fontFamily: "sans-serif",
                }}
            >
                {/* Subtle isometric grid + lifted tile motif echoing the Boxes background */}
                <svg
                    width="1200"
                    height="630"
                    viewBox="0 0 1200 630"
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        opacity: 0.45,
                    }}
                >
                    <defs>
                        <pattern
                            id="iso-grid"
                            width="96"
                            height="56"
                            patternUnits="userSpaceOnUse"
                        >
                            <path
                                d="M48 0 L96 28 L48 56 L0 28 Z"
                                fill="none"
                                stroke="#27272a"
                                strokeWidth="1"
                            />
                        </pattern>
                    </defs>
                    <rect width="1200" height="630" fill="url(#iso-grid)" />
                    {/* Subtle lifted isometric blocks */}
                    <g opacity="0.55">
                        <polygon points="912,84 960,112 912,140 864,112" fill="#52525b" />
                        <polygon points="864,112 912,140 912,172 864,144" fill="#3f3f46" />
                        <polygon points="960,112 912,140 912,172 960,144" fill="#27272a" />

                        <polygon points="1056,420 1104,448 1056,476 1008,448" fill="#71717a" />
                        <polygon points="1008,448 1056,476 1056,508 1008,480" fill="#52525b" />
                        <polygon points="1104,448 1056,476 1056,508 1104,480" fill="#3f3f46" />

                        <polygon points="144,476 192,504 144,532 96,504" fill="#3f3f46" />
                        <polygon points="96,504 144,532 144,562 96,534" fill="#27272a" />
                        <polygon points="192,504 144,532 144,562 192,534" fill="#18181b" />
                    </g>
                </svg>

                {/* Main two-column frame */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        height: "100%",
                        position: "relative",
                    }}
                >
                    {/* Left Copy */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            width: "670px",
                            height: "100%",
                        }}
                    >
                        {/* Brand Mark */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "14px",
                            }}
                        >
                            <div
                                style={{
                                    width: "42px",
                                    height: "42px",
                                    borderRadius: "10px",
                                    backgroundColor: "#18181b",
                                    border: "1px solid #27272a",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fafafa"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect width="5" height="5" x="3" y="3" rx="1" />
                                    <rect width="5" height="5" x="16" y="3" rx="1" />
                                    <rect width="5" height="5" x="3" y="16" rx="1" />
                                    <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                                    <path d="M21 21v.01" />
                                    <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                                    <path d="M3 12h.01" />
                                    <path d="M12 3h.01" />
                                    <path d="M12 16v.01" />
                                    <path d="M16 12h1" />
                                    <path d="M21 12v.01" />
                                    <path d="M12 21v-1" />
                                </svg>
                            </div>
                            <span
                                style={{
                                    fontSize: "24px",
                                    fontWeight: 600,
                                    letterSpacing: "-0.02em",
                                    color: "#fafafa",
                                }}
                            >
                                RQ Code
                            </span>
                        </div>

                        {/* Headline */}
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "16px",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "6px",
                                }}
                            >
                                <span
                                    style={{
                                        fontFamily: arrayFontData ? "Array SemiboldWide" : "sans-serif",
                                        fontSize: "78px",
                                        fontWeight: 600,
                                        lineHeight: 1.0,
                                        color: "#fafafa",
                                    }}
                                >
                                    QR codes
                                </span>
                                <span
                                    style={{
                                        fontSize: "44px",
                                        fontWeight: 600,
                                        lineHeight: 1.15,
                                        letterSpacing: "-0.03em",
                                        color: "#e4e4e7",
                                    }}
                                >
                                    you can edit after printing.
                                </span>
                            </div>

                            <span
                                style={{
                                    fontSize: "22px",
                                    lineHeight: 1.45,
                                    color: "#a1a1aa",
                                    maxWidth: "600px",
                                }}
                            >
                                Change the destination URL or text content anytime without ever reprinting the QR code.
                            </span>
                        </div>

                        {/* Bottom Feature Chips */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                            }}
                        >
                            {["Dynamic /r/slug Links", "Custom Styling", "Live Scan Tracking"].map(
                                (label) => (
                                    <div
                                        key={label}
                                        style={{
                                            display: "flex",
                                            padding: "8px 16px",
                                            borderRadius: "999px",
                                            backgroundColor: "#18181b",
                                            border: "1px solid #27272a",
                                            color: "#d4d4d8",
                                            fontSize: "15px",
                                            fontWeight: 500,
                                        }}
                                    >
                                        {label}
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                    {/* Right QR Workbench Card */}
                    <div
                        style={{
                            width: "350px",
                            height: "450px",
                            borderRadius: "24px",
                            backgroundColor: "#18181b",
                            border: "1px solid #27272a",
                            padding: "28px",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <div
                            style={{
                                width: "100%",
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "13px",
                                color: "#71717a",
                                letterSpacing: "0.08em",
                            }}
                        >
                            <span>PREVIEW</span>
                            <span>DYNAMIC</span>
                        </div>

                        {/* White QR Surface */}
                        <div
                            style={{
                                width: "240px",
                                height: "240px",
                                borderRadius: "18px",
                                backgroundColor: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "20px",
                            }}
                        >
                            <svg width="200" height="200" viewBox="0 0 21 21" fill="#09090b">
                                {/* Top-left finder */}
                                <rect x="0" y="0" width="7" height="7" rx="1.2" />
                                <rect x="1" y="1" width="5" height="5" rx="0.6" fill="#ffffff" />
                                <rect x="2" y="2" width="3" height="3" rx="0.4" />
                                {/* Top-right finder */}
                                <rect x="14" y="0" width="7" height="7" rx="1.2" />
                                <rect x="15" y="1" width="5" height="5" rx="0.6" fill="#ffffff" />
                                <rect x="16" y="2" width="3" height="3" rx="0.4" />
                                {/* Bottom-left finder */}
                                <rect x="0" y="14" width="7" height="7" rx="1.2" />
                                <rect x="1" y="15" width="5" height="5" rx="0.6" fill="#ffffff" />
                                <rect x="2" y="16" width="3" height="3" rx="0.4" />
                                {/* Data modules */}
                                <rect x="9" y="1" width="1.8" height="1.8" rx="0.6" />
                                <rect x="11.2" y="2" width="1.8" height="1.8" rx="0.6" />
                                <rect x="9" y="4" width="1.8" height="1.8" rx="0.6" />
                                <rect x="11.2" y="5.5" width="1.8" height="1.8" rx="0.6" />
                                <rect x="1" y="9" width="1.8" height="1.8" rx="0.6" />
                                <rect x="3.5" y="10.2" width="1.8" height="1.8" rx="0.6" />
                                <rect x="6" y="8.8" width="1.8" height="1.8" rx="0.6" />
                                <rect x="8.8" y="8.8" width="3.4" height="3.4" rx="0.9" />
                                <rect x="13" y="9" width="1.8" height="1.8" rx="0.6" />
                                <rect x="15.5" y="10" width="1.8" height="1.8" rx="0.6" />
                                <rect x="18.2" y="9" width="1.8" height="1.8" rx="0.6" />
                                <rect x="9" y="14" width="1.8" height="1.8" rx="0.6" />
                                <rect x="11.5" y="15.5" width="1.8" height="1.8" rx="0.6" />
                                <rect x="14" y="14" width="3" height="3" rx="0.8" />
                                <rect x="18" y="14" width="2" height="2" rx="0.6" />
                                <rect x="9" y="18" width="2" height="2" rx="0.6" />
                                <rect x="12.5" y="18.2" width="2" height="2" rx="0.6" />
                                <rect x="16" y="18" width="4" height="2" rx="0.6" />
                            </svg>
                        </div>

                        {/* Redirect pill */}
                        <div
                            style={{
                                width: "100%",
                                padding: "12px 14px",
                                borderRadius: "12px",
                                backgroundColor: "#09090b",
                                border: "1px solid #27272a",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                fontSize: "14px",
                                color: "#a1a1aa",
                            }}
                        >
                            <span style={{ color: "#fafafa" }}>/r/a9x4k2</span>
                            <span>Editable</span>
                        </div>
                    </div>
                </div>
            </div>
        ),
        {
            ...size,
            fonts: arrayFontData
                ? [
                      {
                          name: "Array SemiboldWide",
                          data: arrayFontData,
                          weight: 600,
                          style: "normal",
                      },
                  ]
                : undefined,
        }
    );
}
