import type {
    AuthUser,
    LoginInput,
    RegisterInput,
} from "@/services/auth.service";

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
    const response = await fetch("/api/auth", {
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

export const login = (input: LoginInput) =>
    authRequest<SessionResponse>({
        method: "POST",
        body: JSON.stringify({ action: "login", ...input }),
    });

export const register = (input: RegisterInput) =>
    authRequest<SessionResponse>({
        method: "POST",
        body: JSON.stringify({ action: "register", ...input }),
    });

export const getSession = () => authRequest<SessionResponse>({ method: "GET" });

export const logout = () =>
    authRequest<void>({ method: "DELETE", body: undefined });
