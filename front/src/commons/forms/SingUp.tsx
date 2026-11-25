"use client";
import { useState, type ComponentProps } from "react";
import Link from "next/link";
import Input from "../inputs/Input";
import Button from "../buttons/Button";
import useInputValidations, {
    type FormField,
} from "@/hooks/inputValidations";

const SingUp = () => {
    const [formValues, setFormValues] = useState({
        fullName: "",
        email: "",
        password: "",
    });
    const { errors, isFormValid } = useInputValidations(formValues);

    const [loading, setLoading] = useState<boolean>(false);
    const [submitted, setSubmitted] = useState(false);
    const [touched, setTouched] = useState<Record<FormField, boolean>>({
        fullName: false,
        email: false,
        password: false,
    });

    const fieldError = (field: FormField) =>
        submitted || touched[field] ? errors[field] : undefined;

    const touchField = (field: FormField) => {
        setTouched((previous) => ({ ...previous, [field]: true }));
    };

    const updateField = (field: keyof typeof formValues, value: string) => {
        setFormValues((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = (
        event
    ) => {
        event.preventDefault();
        setSubmitted(true);

        if (!isFormValid) return;

        setLoading(true);
    };

    return (
        <div
            className={[
                "w-full max-w-none rounded-[28px] border border-neutral-white/13 p-[clamp(24px,5vw,40px)] text-left",
                "bg-[linear-gradient(160deg,var(--tc-auth-panel-top)_0%,var(--tc-auth-panel-bottom)_100%)] backdrop-blur-[18px] backdrop-saturate-[1.4]",
                "shadow-auth-panel",
            ].join(" ")}
        >
            <header className="mb-[28px] flex flex-col gap-[8px]">
                <h1 className="m-0 text-[clamp(26px,3vw,32px)] leading-[1.1] font-semibold tracking-[-0.03em] text-text-strong">
                    Creá tu cuenta
                </h1>
                <p className="m-0 text-[14px] leading-[1.55] text-text-muted">
                    Registrá terrenos, sumá tus datos y guardá evaluaciones
                    preliminares.
                </p>
            </header>

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-[18px]"
                noValidate
            >
                <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    label="Nombre y apellido"
                    placeholder="Ana Gómez"
                    autoComplete="name"
                    required
                    value={formValues.fullName}
                    error={fieldError("fullName")}
                    onBlur={() => touchField("fullName")}
                    onChange={(event) =>
                        updateField("fullName", event.target.value)
                    }
                />

                <Input
                    id="email"
                    name="email"
                    type="email"
                    label="Email"
                    placeholder="ana@campo.com.ar"
                    autoComplete="email"
                    inputMode="email"
                    required
                    value={formValues.email}
                    error={fieldError("email")}
                    onBlur={() => touchField("email")}
                    onChange={(event) =>
                        updateField("email", event.target.value)
                    }
                />

                <Input
                    id="password"
                    name="password"
                    type="password"
                    label="Contraseña"
                    placeholder="Ingresar contraseña"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={formValues.password}
                    error={fieldError("password")}
                    onBlur={() => touchField("password")}
                    onChange={(event) =>
                        updateField("password", event.target.value)
                    }
                />

                <Button
                    type="submit"
                    fullWidth
                    size="md"
                    loading={loading}
                    className="mt-[24px]"
                >
                    Crear cuenta
                </Button>
            </form>

            <p className="m-0 mt-[24px] text-center text-[16px] text-soft">
                ¿Ya tenés cuenta?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-sprout hover:text-sprout-hover"
                >
                    Ingresá
                </Link>
            </p>
        </div>
    );
};

export default SingUp;
