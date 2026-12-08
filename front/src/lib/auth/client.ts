import type { AuthUser } from "@/services/auth.service";
import { fetchWithSessionRecovery } from "@/lib/auth/fetch-with-session-recovery";

export type SessionResponse = { user: AuthUser };

export class AuthClientError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "AuthClientError";
    }
}

const authRequest = async <T>(init: RequestInit): Promise<T> => {
    const response = await fetchWithSessionRecovery("/api/auth", {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...init.headers,
        },
        cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as
        T | { message?: string } | null;

    if (!response.ok) {
        const message =
            data && typeof data === "object" && "message" in data
                ? (data.message ??
                  "No pudimos completar la operación. Intentá nuevamente.")
                : "No pudimos completar la operación. Intentá nuevamente.";
        throw new AuthClientError(message, response.status);
    }

    return data as T;
};

export const getSession = () => authRequest<SessionResponse>({ method: "GET" });

export const logout = () =>
    authRequest<void>({ method: "DELETE", body: undefined });
