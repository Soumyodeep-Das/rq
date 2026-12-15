"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { InputField } from "@/components/auth/InputField";
import { AuthNavbar } from "@/components/auth/AuthNavbar";
import { Boxes } from "@/components/ui/boxes";
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { commitHeroDraftIfPresent } from "@/lib/hero-draft";
import { toast } from "sonner";

function SignupFormContent() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();
    const fromHero = searchParams.get("from") === "hero";
    const { user, fetchUser, setUser, loading: authLoading } = useAuthStore();

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    useEffect(() => {
        if (!authLoading && user) {
            router.push("/dashboard");
        }
    }, [user, authLoading, router]);

    async function handleSignup(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Unable to create account.");
                setLoading(false);
                return;
            }

            setUser(data.user);

            if (fromHero) {
                const created = await commitHeroDraftIfPresent();
                if (created) {
                    toast.success("Account created and your dynamic RQ code is live!");
                    router.push("/dashboard/manage");
                    return;
                }
            }

            toast.success("Account created successfully!");
            router.push("/dashboard");
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Create an account"
            subtitle={
                fromHero
                    ? "Sign up to save and edit your dynamic QR code anytime."
                    : "Start creating dynamic QR codes today."
            }
            linkText="Already have an account?"
            linkActionText="Log in"
            linkHref={fromHero ? "/login?from=hero" : "/login"}
        >
            <div className="space-y-4">
                {error && (
                    <div
                        role="alert"
                        className="p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-red-300 text-sm font-medium flex items-center gap-2"
                    >
                        <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}

                <form className="space-y-4" onSubmit={handleSignup}>
                    <InputField
                        id="signup-name"
                        name="name"
                        label="Full name"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="Jane Doe"
                        icon={User}
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError("");
                        }}
                        required
                    />

                    <InputField
                        id="signup-email"
                        name="email"
                        label="Email address"
                        type="email"
                        autoComplete="username"
                        spellCheck={false}
                        autoCapitalize="none"
                        autoCorrect="off"
                        enterKeyHint="next"
                        placeholder="name@example.com"
                        icon={Mail}
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError("");
                        }}
                        required
                    />

                    <div className="space-y-1">
                        <InputField
                            id="signup-password"
                            name="password"
                            label="Password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            enterKeyHint="done"
                            minLength={8}
                            aria-describedby="signup-password-hint"
                            placeholder="At least 8 characters"
                            icon={Lock}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError("");
                            }}
                            required
                            rightElement={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-pressed={showPassword}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="p-2 text-zinc-400 hover:text-zinc-100 rounded-lg transition-colors cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            }
                        />
                        <p id="signup-password-hint" className="text-xs text-zinc-500">
                            Minimum 8 characters.
                        </p>
                    </div>

                    <div className="flex items-start gap-3 pt-1">
                        <input
                            id="terms"
                            name="terms"
                            type="checkbox"
                            required
                            className="mt-0.5 w-4 h-4 border border-zinc-700 rounded bg-zinc-950 focus:ring-2 focus:ring-zinc-500 accent-zinc-100"
                        />
                        <label htmlFor="terms" className="text-xs text-zinc-400 leading-relaxed">
                            I agree to the{" "}
                            <Link href="#" className="text-zinc-200 hover:text-white underline">
                                Terms
                            </Link>{" "}
                            and{" "}
                            <Link href="#" className="text-zinc-200 hover:text-white underline">
                                Privacy Policy
                            </Link>
                            .
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-11 bg-zinc-50 hover:bg-zinc-200 text-zinc-950 font-semibold text-sm rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center cursor-pointer"
                    >
                        {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            "Create Account"
                        )}
                    </button>
                </form>
            </div>
        </AuthLayout>
    );
}

export default function SignupPage() {
    return (
        <div className="min-h-dvh bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-700 flex flex-col">
            <AuthNavbar />
            <Boxes
                className="flex-1 flex flex-col justify-center"
                activity={0.7}
                color="#71717a"
                colors={["#38bdf8", "#818cf8", "#2dd4bf", "#a78bfa"]}
                fade="radial"
                lift={0.5}
                opacity={0.45}
                size={64}
                tint={0.75}
            >
                <main className="flex items-center justify-center p-6">
                    <Suspense fallback={null}>
                        <SignupFormContent />
                    </Suspense>
                </main>
            </Boxes>
        </div>
    );
}
