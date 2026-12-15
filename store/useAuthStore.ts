import { create } from "zustand";
import type { User } from "@/types";

interface AuthState {
    user: User | null;
    loading: boolean;
    setUser: (user: User | null) => void;
    fetchUser: () => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => set({ user, loading: false }),
    fetchUser: async () => {
        set({ loading: true });
        try {
            const res = await fetch("/api/auth/me", { cache: "no-store" });
            if (!res.ok) {
                set({ user: null, loading: false });
                return;
            }
            const data = await res.json();
            set({ user: data.user ?? null, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },
    logout: async () => {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } catch (error) {
            console.error(error);
        } finally {
            set({ user: null, loading: false });
        }
    },
}));
