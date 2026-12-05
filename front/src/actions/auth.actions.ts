"use server";

import { redirect } from "next/navigation";
import { setAuthCookiesFromServerAction } from "@/lib/auth/cookies";
import type { AuthActionState } from "@/lib/auth/action-state";
import { login, register } from "@/services/auth.service";
import { readValue, validateAuth } from "@/utils/authValidations";

const getFieldErrors = (
    errors: Partial<Record<"fullName" | "email" | "password", string>>
) =>
    Object.fromEntries(
        Object.entries(errors).filter(
            (entry): entry is [string, string] => Boolean(entry[1])
        )
    );

export const loginAction = async (
    _previousState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> => {
    const email = readValue(formData, "email").toLowerCase();
    const password = readValue(formData, "password");
    const validation = validateAuth({ email, password }, "signIn");

    if (!validation.isFormValid) {
        return {
            error: "Revisá los datos ingresados.",
            fieldErrors: getFieldErrors(validation.errors),
        };
    }

    const result = await login({ email, password });
    if ("error" in result) return { error: result.error };

    await setAuthCookiesFromServerAction(result.data);
    redirect("/dashboard");
};

export const registerAction = async (
    _previousState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> => {
    const fullName = readValue(formData, "fullName");
    const email = readValue(formData, "email").toLowerCase();
    const password = readValue(formData, "password");
    const validation = validateAuth(
        { fullName, email, password },
        "signUp"
    );

    if (!validation.isFormValid) {
        return {
            error: "Revisá los datos ingresados.",
            fieldErrors: getFieldErrors(validation.errors),
        };
    }

    const result = await register({ fullName, email, password });
    if ("error" in result) return { error: result.error };

    await setAuthCookiesFromServerAction(result.data);
    redirect("/dashboard");
};
