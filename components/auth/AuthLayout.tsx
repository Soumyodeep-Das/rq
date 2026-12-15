import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    linkText: string;
    linkActionText: string;
    linkHref: string;
}

export const AuthLayout = ({
    title,
    subtitle,
    children,
    linkText,
    linkHref,
    linkActionText,
}: AuthLayoutProps) => (
    <div className="w-full max-w-md">
        <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-zinc-400 hover:text-zinc-100 transition-colors text-sm font-medium group"
        >
            <ArrowLeft
                size={15}
                className="group-hover:-translate-x-0.5 transition-transform"
                aria-hidden="true"
            />
            Back to Home
        </Link>

        <div className="bg-zinc-900/85 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/50">
            <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 mb-1.5">
                    {title}
                </h1>
                <p className="text-sm text-zinc-400">{subtitle}</p>
            </div>

            {children}

            <div className="mt-6 pt-5 border-t border-zinc-800 text-center">
                <p className="text-zinc-400 text-sm">
                    {linkText}{" "}
                    <Link
                        href={linkHref}
                        className="text-zinc-100 hover:text-white font-medium underline underline-offset-4"
                    >
                        {linkActionText}
                    </Link>
                </p>
            </div>
        </div>
    </div>
);
