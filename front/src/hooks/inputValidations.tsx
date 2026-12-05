"use client";

import { useState } from "react";
import {
    validateAuth,
    type AuthField,
    type AuthValidationMode,
} from "@/utils/authValidations";

export type FormField = AuthField;

const useInputValidations = (mode: AuthValidationMode) => {
    const [errors, setErrors] = useState<
        Partial<Record<AuthField, string | undefined>>
    >({});
    const [isComplete, setIsComplete] = useState(false);

    const validateField = (field: AuthField, value: string) => {
        const result = validateAuth(
            {
                fullName: field === "fullName" ? value : "",
                email: field === "email" ? value : "",
                password: field === "password" ? value : "",
            },
            mode,
            field
        );

        setErrors((previous) => ({
            ...previous,
            [field]: result.errors[field],
        }));
    };

    const validateFieldOnChange = (field: AuthField, value: string) => {
        setErrors((previous) => {
            if (!Object.hasOwn(previous, field)) return previous;

            const result = validateAuth(
                {
                    fullName: field === "fullName" ? value : "",
                    email: field === "email" ? value : "",
                    password: field === "password" ? value : "",
                },
                mode,
                field
            );

            return {
                ...previous,
                [field]: result.errors[field],
            };
        });
    };

    const validateForm = (form: HTMLFormElement) => {
        const formData = new FormData(form);
        const result = validateAuth(
            {
                fullName: String(formData.get("fullName") ?? ""),
                email: String(formData.get("email") ?? ""),
                password: String(formData.get("password") ?? ""),
            },
            mode
        );

        setErrors(result.errors);
        return result.isFormValid;
    };

    const updateFormCompleteness = (form: HTMLFormElement) => {
        const formData = new FormData(form);
        const requiredFields: AuthField[] =
            mode === "signUp"
                ? ["fullName", "email", "password"]
                : ["email", "password"];

        setIsComplete(
            requiredFields.every((field) => {
                const value = String(formData.get(field) ?? "");
                return field === "password"
                    ? value.length > 0
                    : value.trim().length > 0;
            })
        );
    };

    const getError = (
        field: AuthField,
        serverErrors?: Partial<Record<AuthField, string>>
    ) =>
        Object.hasOwn(errors, field)
            ? errors[field]
            : serverErrors?.[field];

    return {
        validateField,
        validateFieldOnChange,
        validateForm,
        updateFormCompleteness,
        getError,
        isComplete,
    };
};

export default useInputValidations;
