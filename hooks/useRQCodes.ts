import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { RQCode } from "@/types";

export function useRQCodes(userId?: string) {
    const queryKey = ["rqCodes", userId];

    const { data: rqCodes, isLoading, error } = useQuery<RQCode[], Error>({
        queryKey,
        queryFn: async () => {
            if (!userId) return [];
            const res = await fetch("/api/rq", { cache: "no-store" });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to load RQ codes");
            }
            return data.rqCodes as RQCode[];
        },
        enabled: !!userId,
    });

    return { rqCodes, isLoading, error };
}

export function useCreateRQ() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: {
            content: string;
            contentType: "url" | "text";
            qrOptions: string;
        }) => {
            const res = await fetch("/api/rq", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to create RQ Code");
            }
            return data.rqCode as RQCode;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["rqCodes"] });
        },
        onError: (err: Error) => {
            toast.error(err.message || "Failed to create RQ Code");
        },
    });
}

export function useDeleteRQ() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/rq/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to delete");
            }
        },
        onSuccess: () => {
            toast.success("RQ Code deleted successfully");
            queryClient.invalidateQueries({ queryKey: ["rqCodes"] });
        },
        onError: (err: Error) => {
            toast.error(err.message || "Failed to delete");
        },
    });
}

export function useUpdateRQ() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: Partial<Pick<RQCode, "content" | "contentType" | "isActive" | "qrOptions">>;
        }) => {
            const res = await fetch(`/api/rq/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const json = await res.json();
            if (!res.ok) {
                throw new Error(json.error || "Failed to update");
            }
            return json.rqCode as RQCode;
        },
        onSuccess: () => {
            toast.success("Updated successfully");
            queryClient.invalidateQueries({ queryKey: ["rqCodes"] });
        },
        onError: (err: Error) => {
            toast.error(err.message || "Failed to update");
        },
    });
}
