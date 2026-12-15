"use client";

export type DotType = "rounded" | "dots" | "classy" | "classy-rounded" | "square" | "extra-rounded";
export type CornerSquareType = "dot" | "square" | "extra-rounded" | "rounded" | "dots" | "classy" | "classy-rounded";

export interface QRStyleState {
    dotsColor: string;
    dotsType: DotType;
    bgColor: string;
    cornerType: CornerSquareType;
    cornerColor: string;
}

interface QRStyleControlsProps {
    style: QRStyleState;
    onChange: (newStyle: QRStyleState) => void;
}

export default function QRStyleControls({ style, onChange }: QRStyleControlsProps) {
    const updateStyle = <K extends keyof QRStyleState>(key: K, value: QRStyleState[K]) => {
        const newStyle: QRStyleState = { ...style, [key]: value };
        if (key === "dotsColor" && typeof value === "string") {
            newStyle.cornerColor = value;
        }
        onChange(newStyle);
    };

    return (
        <div className="space-y-5">
            <div>
                <label className="text-xs font-medium mb-2 block text-zinc-400">
                    Module Pattern
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {["rounded", "dots", "classy", "classy-rounded", "square", "extra-rounded"].map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => updateStyle("dotsType", type as DotType)}
                            className={`text-xs px-2.5 py-2 rounded-lg border capitalize transition-colors cursor-pointer ${
                                style.dotsType === type
                                    ? "bg-zinc-800 border-zinc-600 text-zinc-50 font-medium"
                                    : "bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200"
                            }`}
                        >
                            {type.replace("-", " ")}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="text-xs font-medium mb-2 block text-zinc-400">
                    Corner Markers
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {["dot", "square", "extra-rounded"].map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => updateStyle("cornerType", type as CornerSquareType)}
                            className={`text-xs px-2.5 py-2 rounded-lg border capitalize transition-colors cursor-pointer ${
                                style.cornerType === type
                                    ? "bg-zinc-800 border-zinc-600 text-zinc-50 font-medium"
                                    : "bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200"
                            }`}
                        >
                            {type.replace("-", " ")}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label
                        htmlFor="qr-dots-color"
                        className="text-xs font-medium mb-2 block text-zinc-400"
                    >
                        Foreground Color
                    </label>
                    <input
                        id="qr-dots-color"
                        type="color"
                        value={style.dotsColor}
                        onChange={(e) => updateStyle("dotsColor", e.target.value)}
                        className="h-10 w-full cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 p-1"
                    />
                </div>
                <div>
                    <label
                        htmlFor="qr-bg-color"
                        className="text-xs font-medium mb-2 block text-zinc-400"
                    >
                        Background Color
                    </label>
                    <input
                        id="qr-bg-color"
                        type="color"
                        value={style.bgColor}
                        onChange={(e) => updateStyle("bgColor", e.target.value)}
                        className="h-10 w-full cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 p-1"
                    />
                </div>
            </div>
        </div>
    );
}
