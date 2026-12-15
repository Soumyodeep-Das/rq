"use client";

import { useEffect, useImperativeHandle, useMemo, useRef } from "react";
import QRCodeStyling, {
    Options,
    CornerDotType,
    CornerSquareType,
    DotType,
} from "qr-code-styling";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface StyledQRCodeHandle {
    download: (extension: "png" | "svg") => void;
}

interface StyledQRCodeProps {
    data: string;
    width?: number;
    height?: number;
    image?: string;
    className?: string;
    dotsOptions?: {
        color?: string;
        type?: DotType;
    };
    backgroundOptions?: {
        color?: string;
    };
    cornersSquareOptions?: {
        type?: CornerSquareType;
        color?: string;
    };
    showDownloads?: boolean;
    downloadName?: string;
    qrRef?: React.Ref<StyledQRCodeHandle>;
}

export default function StyledQRCode({
    data,
    width = 300,
    height = 300,
    image,
    className,
    dotsOptions,
    backgroundOptions,
    cornersSquareOptions,
    showDownloads = true,
    downloadName = "rq-code",
    qrRef,
}: StyledQRCodeProps) {
    const ref = useRef<HTMLDivElement>(null);
    const qrCode = useRef<QRCodeStyling | null>(null);

    const options = useMemo<Options>(
        () => ({
            width,
            height,
            type: "svg",
            data,
            image,
            margin: 10,
            qrOptions: {
                typeNumber: 0,
                mode: "Byte",
                errorCorrectionLevel: "Q",
            },
            imageOptions: {
                hideBackgroundDots: true,
                imageSize: 0.4,
                margin: 10,
                crossOrigin: "anonymous",
            },
            dotsOptions: {
                color: dotsOptions?.color ?? "#000000",
                type: dotsOptions?.type ?? ("extra-rounded" as DotType),
            },
            backgroundOptions: {
                color: backgroundOptions?.color ?? "#ffffff",
            },
            cornersSquareOptions: {
                type: cornersSquareOptions?.type ?? ("extra-rounded" as CornerSquareType),
                color: cornersSquareOptions?.color ?? "#000000",
            },
            cornersDotOptions: {
                type: "dot" as CornerDotType,
                color: cornersSquareOptions?.color ?? dotsOptions?.color ?? "#000000",
            },
        }),
        [
            width,
            height,
            data,
            image,
            dotsOptions?.color,
            dotsOptions?.type,
            backgroundOptions?.color,
            cornersSquareOptions?.type,
            cornersSquareOptions?.color,
        ]
    );

    useEffect(() => {
        if (!qrCode.current) {
            qrCode.current = new QRCodeStyling(options);
            if (ref.current) {
                qrCode.current.append(ref.current);
            }
        } else {
            qrCode.current.update(options);
        }
    }, [options]);

    const download = (extension: "png" | "svg") => {
        if (qrCode.current) {
            qrCode.current.download({
                name: downloadName,
                extension,
            });
        }
    };

    useImperativeHandle(qrRef, () => ({
        download,
    }));

    return (
        <div className={`flex flex-col items-center gap-4 ${className ?? ""}`}>
            <div
                ref={ref}
                className="overflow-hidden rounded-xl border border-black/10"
                style={{ backgroundColor: backgroundOptions?.color ?? "#ffffff" }}
            />

            {showDownloads && (
                <div className="flex gap-2 w-full justify-center">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => download("png")}
                        className="flex items-center gap-2 border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-50 cursor-pointer"
                    >
                        <Download size={14} /> PNG
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => download("svg")}
                        className="flex items-center gap-2 border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-50 cursor-pointer"
                    >
                        <Download size={14} /> SVG
                    </Button>
                </div>
            )}
        </div>
    );
}
