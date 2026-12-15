import type { HeroQRDraft } from "@/types";

const HERO_DRAFT_KEY = "rq_hero_draft";

export function saveHeroDraft(draft: HeroQRDraft): void {
    if (typeof window === "undefined") return;
    try {
        sessionStorage.setItem(HERO_DRAFT_KEY, JSON.stringify(draft));
    } catch {
        // Ignore storage quota errors
    }
}

export function readHeroDraft(): HeroQRDraft | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = sessionStorage.getItem(HERO_DRAFT_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as HeroQRDraft;
    } catch {
        return null;
    }
}

export function clearHeroDraft(): void {
    if (typeof window === "undefined") return;
    try {
        sessionStorage.removeItem(HERO_DRAFT_KEY);
    } catch {
        // Ignore
    }
}

/**
 * Attempts to persist a saved hero QR draft to the authenticated user's account.
 * Returns true if a draft existed and was created successfully.
 */
export async function commitHeroDraftIfPresent(): Promise<boolean> {
    const draft = readHeroDraft();
    if (!draft || !draft.content.trim()) return false;

    const res = await fetch("/api/rq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content: draft.content.trim(),
            contentType: draft.contentType,
            qrOptions: JSON.stringify(draft.qrOptions ?? {}),
        }),
    });

    if (res.ok) {
        clearHeroDraft();
        return true;
    }
    return false;
}
