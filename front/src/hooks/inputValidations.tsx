

type InputValidationValues = {
    fullName?: string;
    email: string;
    password: string;
};

export type FormField = "fullName" | "email" | "password";
type ValidationMode = "signUp" | "signIn";

const useInputValidations = ({
    fullName,
    email,
    password,
}: InputValidationValues, mode: ValidationMode = "signUp") => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
    const errors: Record<FormField, string | undefined> = {
        fullName:
            mode === "signUp" && (fullName ?? "").trim().length === 0
                ? "Ingresá un nombre."
                : undefined,
        email: emailValidations.isEmpty
            ? "Ingresá tu email."
            : !emailValidations.isValid
                ? "Revisá el formato, por ejemplo ana@campo.com.ar."
                : undefined,
        password:
            password.length === 0
                ? mode === "signIn"
                    ? "Ingresá tu contraseña."
                    : "Creá una contraseña."
                : mode === "signUp" && !isPasswordValid
                    ? "Usá 8 caracteres, una mayúscula y un número."
                    : undefined,
    };
    const isFormValid = !Object.values(errors).some(Boolean);

    return {
        errors,
        isFormValid,
        emailValidations,
        passwordValidations,
        isEmailValid: emailValidations.isValid,
        isPasswordValid,
    };
};

export default useInputValidations;
