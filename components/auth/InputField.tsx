import React from "react";
import { LucideIcon } from "lucide-react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon: LucideIcon;
    label?: string;
    rightElement?: React.ReactNode;
}

export const InputField = ({
    icon: Icon,
    label,
    id,
    rightElement,
    className = "",
    ...props
}: InputFieldProps) => (
    <div className="space-y-1.5">
        {label && id && (
            <label
                htmlFor={id}
                className="block text-xs font-medium text-zinc-300"
            >
                {label}
            </label>
        )}
        <div className="relative group">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-zinc-200 transition-colors pointer-events-none">
                <Icon size={17} aria-hidden="true" />
            </div>
            <input
                id={id}
                {...props}
                className={`w-full min-h-11 bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-xl py-2.5 pl-10 ${
                    rightElement ? "pr-11" : "pr-3.5"
                } text-base sm:text-sm focus:outline-none focus:border-zinc-500 transition-colors placeholder:text-zinc-600 ${className}`}
            />
            {rightElement && (
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                    {rightElement}
                </div>
            )}
        </div>
    </div>
);
