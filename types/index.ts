import { Models } from "appwrite";

export interface QRStyleOptions {
    dotsColor?: string;
    dotsType?: string;
    bgColor?: string;
    cornerType?: string;
    cornerColor?: string;
}

export interface RQCode extends Models.Document {
    slug: string;
    isActive: boolean;
    content: string;
    contentType: 'url' | 'text';
    qrOptions: string; // JSON string of QRStyleOptions
    scanCount: number;
    userId: string;
}
