const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthField = "fullName" | "email" | "password";
export type AuthValidationMode = "signUp" | "signIn";

export type AuthValidationValues = {
    fullName?: string;
    email: string;
    password: string;
};

export const readValue = (formData: FormData, field: AuthField) => {
    const value = String(formData.get(field) ?? "");
    return field === "password" ? value : value.trim();
};

export const validateAuth = (
    { fullName, email, password }: AuthValidationValues,
    mode: AuthValidationMode = "signUp",
    field?: AuthField
) => {
    const validateAuthField = (fieldToValidate: AuthField, value: string) => {
        if (fieldToValidate === "fullName") {
            return mode === "signUp" && value.trim().length === 0
                ? "Ingresá un nombre."
                : undefined;
        }

        if (fieldToValidate === "email") {
            if (!value.trim()) return "Ingresá tu email.";
            if (!emailPattern.test(value.trim())) {
                return "Revisá el formato, por ejemplo ana@campo.com.ar.";
            }
            return undefined;
        }

        if (!value) {
            return mode === "signIn"
                ? "Ingresá tu contraseña."
                : "Creá una contraseña.";
        }

        if (
            mode === "signUp" &&
            (value.length < 8 ||
                !/[A-Z]/.test(value) ||
                !/\d/.test(value))
        ) {
            return "Usá 8 caracteres, una mayúscula y un número.";
        }
    };

    const emailValidations = {
        isValid: emailPattern.test(email),
        isEmpty: email.trim().length === 0,
    };
    const passwordValidations = {
        hasMinLength: password.length >= 8,
        hasUppercase: /[A-Z]/.test(password),
        hasNumber: /\d/.test(password),
    };
    const isPasswordValid = Object.values(passwordValidations).every(Boolean);
    const values: Record<AuthField, string> = {
        fullName: fullName ?? "",
        email,
        password,
    };
    const errors: Partial<Record<AuthField, string>> = field
        ? { [field]: validateAuthField(field, values[field]) }
        : {
              fullName: validateAuthField("fullName", values.fullName),
              email: validateAuthField("email", values.email),
              password: validateAuthField("password", values.password),
          };

    return {
        errors,
        isFormValid: !Object.values(errors).some(Boolean),
        emailValidations,
        passwordValidations,
        isEmailValid: emailValidations.isValid,
        isPasswordValid,
    };
};
