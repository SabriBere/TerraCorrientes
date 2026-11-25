"use client";
import { useState, type ComponentProps } from "react";
import Link from "next/link";
import Input from "../inputs/Input";
import Button from "../buttons/Button";

const SingUp = () => {
    const [formValues, setFormValues] = useState({
        fullName: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState<boolean>(false);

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
        setLoading(true);
    };

    return (
        <div
            className={[
                "w-full max-w-[480px] rounded-[28px] border border-neutral-white/13 p-[clamp(24px,5vw,40px)] text-left",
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
                className="flex flex-col gap-[16px]"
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
                    onChange={(event) =>
                        updateField("email", event.target.value)
                    }
                />

                <Input
                    id="password"
                    name="password"
                    type="password"
                    label="Contraseña"
                    placeholder="Mínimo 8 caracteres"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={formValues.password}
                    onChange={(event) =>
                        updateField("password", event.target.value)
                    }
                />

                <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={loading}
                    className="mt-[8px]"
                >
                    Crear cuenta
                </Button>
            </form>

            <p className="m-0 mt-[24px] text-center text-[14px] text-soft">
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
