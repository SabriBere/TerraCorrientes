const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type InputValidationValues = {
    email: string;
    password: string;
};

const useInputValidations = ({
    email,
    password,
}: InputValidationValues) => {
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

    return {
        emailValidations,
        passwordValidations,
        isEmailValid: emailValidations.isValid,
        isPasswordValid,
    };
};

export default useInputValidations;
