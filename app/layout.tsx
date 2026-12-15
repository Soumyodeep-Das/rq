import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: "RQ Code — QR Codes You Can Edit After Printing",
  description:
    "Generate custom dynamic QR codes and update their destination URL or text anytime without reprinting.",
  openGraph: {
    title: "RQ Code — QR Codes You Can Edit After Printing",
    description:
      "Generate custom dynamic QR codes and update their destination URL or text anytime without reprinting.",
    type: "website",
    siteName: "RQ Code",
  },
  twitter: {
    card: "summary_large_image",
    title: "RQ Code — QR Codes You Can Edit After Printing",
    description:
      "Generate custom dynamic QR codes and update their destination URL or text anytime without reprinting.",
  },
};

import { QueryProvider } from "@/components/providers/query-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
