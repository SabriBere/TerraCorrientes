"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
    readValue,
    validateAuth,
    type AuthField,
} from "@/utils/authValidations";

const API_URL = process.env.API_URL ?? "http://localhost:5088";

export type AuthActionState = {
    message?: string;
    errors?: Partial<Record<AuthField, string>>;
};

export type AuthApiResponse = {
    accessToken: string;
    accessTokenExpiration: string;
    refreshToken: string;
    refreshTokenExpiration: string;
    user: AuthUser;
};

export type AuthUser = {
    id: string;
    email: string;
    fullName: string;
    producerType: string | null;
    phoneNumber: string | null;
    createdAt: string;
};

export type LoginInput = {
    email: string;
    password: string;
};

export type RegisterInput = LoginInput & {
    fullName: string;
    producerType?: string;
    phoneNumber?: string;
};

export type AuthServiceResult<T> =
    { data: T; status: number } | { error: string; status: number };

const requestApi = async <T>(
    endpoint: string,
    init: RequestInit
): Promise<AuthServiceResult<T>> => {
    try {
        const response = await fetch(new URL(endpoint, API_URL), {
            ...init,
            headers: {
                Accept: "application/json",
                ...init.headers,
            },
            cache: "no-store",
        });
        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            const problem = (data ?? {}) as {
                message?: string;
                detail?: string;
                title?: string;
            };

            return {
                error:
                    problem.message ??
                    problem.detail ??
                    problem.title ??
                    "No pudimos completar la operación. Intentá nuevamente.",
                status: response.status,
            };
        }

        return { data: data as T, status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};

const post = <T>(endpoint: string, body: object) =>
    requestApi<T>(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

export const login = async (input: LoginInput) =>
    await post<AuthApiResponse>("/api/Auth/login", input);

export const register = async (input: RegisterInput) =>
    await post<AuthApiResponse>("/api/Auth/register", input);

export const refresh = async (refreshToken: string) =>
    await post<AuthApiResponse>("/api/Auth/refresh", { refreshToken });

export const logout = async (refreshToken: string) =>
    await post<null>("/api/Auth/logout", { refreshToken });

export const getCurrentUser = async (accessToken: string) =>
    await requestApi<AuthUser>("/api/Auth/me", {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
    });

const createSession = async (data: AuthApiResponse) => {
    const cookieStore = await cookies();
    cookieStore.set("tc_session", data.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
    });
};

export const registerAction = async (
    _previousState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> => {
    const fullName = readValue(formData, "fullName");
    const email = readValue(formData, "email").toLowerCase();
    const password = readValue(formData, "password");
    const { errors } = validateAuth({ fullName, email, password }, "signUp");

    if (Object.values(errors).some(Boolean)) return { errors };

    const result = await register({
        fullName,
        email,
        password,
    });

    if ("error" in result) return { message: result.error };

    await createSession(result.data);
    redirect("/dashboard");
};

export const loginAction = async (
    _previousState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> => {
    const email = readValue(formData, "email").toLowerCase();
    const password = readValue(formData, "password");
    const { errors } = validateAuth({ email, password }, "signIn");

    if (Object.values(errors).some(Boolean)) return { errors };

    const result = await login({ email, password });

    if ("error" in result) return { message: result.error };

    await createSession(result.data);
    redirect("/dashboard");
};
