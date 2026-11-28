"use client";
import { useEffect } from "react";
import { toast } from "@/commons/toast/Toast";
import useInputValidations from "@/hooks/inputValidations";
import { useRegister } from "@/hooks/useAuth";
import Link from "next/link";
import Input from "../inputs/Input";
import Button from "../buttons/Button";

const SingUp = () => {
    const { mutate: register, isPending, error } = useRegister();
    const {
        validateField,
        validateFieldOnChange,
        validateForm,
        updateFormCompleteness,
        getError,
        isComplete,
    } = useInputValidations("signUp");

    useEffect(() => {
        if (!error) return;

        toast.error({
            title: "No pudimos crear tu cuenta",
            message: error.message,
        });
    }, [error]);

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
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!validateForm(event.currentTarget)) {
                        return;
                    }

                    const formData = new FormData(event.currentTarget);
                    register({
                        fullName: String(formData.get("fullName") ?? "").trim(),
                        email: String(formData.get("email") ?? "")
                            .trim()
                            .toLowerCase(),
                        password: String(formData.get("password") ?? ""),
                    });
                }}
                onInput={(event) => updateFormCompleteness(event.currentTarget)}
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
                    error={getError("fullName")}
                    onBlur={(event) =>
                        validateField("fullName", event.target.value)
                    }
                    onChange={(event) =>
                        validateFieldOnChange("fullName", event.target.value)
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
                    error={getError("email")}
                    onBlur={(event) =>
                        validateField("email", event.target.value)
                    }
                    onChange={(event) =>
                        validateFieldOnChange("email", event.target.value)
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
                    pattern="(?=.*[A-Z])(?=.*\\d).{8,}"
                    title="Usá 8 caracteres, una mayúscula y un número."
                    required
                    error={getError("password")}
                    onBlur={(event) =>
                        validateField("password", event.target.value)
                    }
                    onChange={(event) =>
                        validateFieldOnChange("password", event.target.value)
                    }
                />

                <Button
                    type="submit"
                    fullWidth
                    size="md"
                    loading={isPending}
                    loadingLabel="Creando cuenta…"
                    disabled={!isComplete}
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
