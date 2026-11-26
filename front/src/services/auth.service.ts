"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readValue, validateAuth, type AuthField } from "@/utils/authValidations";

const API_URL = process.env.API_URL ?? "http://localhost:5088";

export type AuthActionState = {
    message?: string;
    errors?: Partial<Record<AuthField, string>>;
};

type AuthApiResponse = {
    accessToken?: string;
    token?: string;
    message?: string;
};

const requestAuth = async (
    endpoint: "/api/auth/register" | "/api/auth/login",
    body: Record<string, string>
) => {
    try {
        const response = await fetch(new URL(endpoint, API_URL), {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
            cache: "no-store",
        });
        const data = (await response
            .json()
            .catch(() => ({}))) as AuthApiResponse;

        if (!response.ok) {
            return {
                error:
                    data.message ??
                    "No pudimos completar la operación. Intentá nuevamente.",
            };
        }

        return { data };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
        };
    }
};

const createSession = async (data: AuthApiResponse) => {
    const token = data.accessToken ?? data.token;

    if (!token) return;

    const cookieStore = await cookies();
    cookieStore.set("tc_session", token, {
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
    const { errors } = validateAuth(
        { fullName, email, password },
        "signUp"
    );

    if (Object.values(errors).some(Boolean)) return { errors };

    const result = await requestAuth("/api/auth/register", {
        fullName,
        email,
        password,
    });

    if (result.error) return { message: result.error };

    await createSession(result.data ?? {});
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

    const result = await requestAuth("/api/auth/login", { email, password });

    if (result.error) return { message: result.error };

    await createSession(result.data ?? {});
    redirect("/dashboard");
};
