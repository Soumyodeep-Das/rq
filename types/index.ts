export interface QRStyleOptions {
    dotsColor?: string;
    dotsType?: string;
    bgColor?: string;
    cornerType?: string;
    cornerColor?: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface RQCode {
    id: string;
    userId: string;
    slug: string;
    isActive: boolean;
    content: string;
    contentType: "url" | "text";
    qrOptions: string; // JSON string of QRStyleOptions
    scanCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface HeroQRDraft {
    content: string;
    contentType: "url" | "text";
    qrOptions: QRStyleOptions;
}
