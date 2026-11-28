"use client";
import { useEffect } from "react";
import Link from "next/link";
import Input from "../inputs/Input";
import Button from "../buttons/Button";
import { toast } from "@/commons/toast/Toast";
import useInputValidations from "@/hooks/inputValidations";
import { useLogin } from "@/hooks/useAuth";

const SingIn = () => {
    const { mutate: login, isPending, error } = useLogin();
    const {
        validateField,
        validateFieldOnChange,
        validateForm,
        updateFormCompleteness,
        getError,
        isComplete,
    } = useInputValidations("signIn");

    useEffect(() => {
        if (!error) return;

        toast.error({
            title: "No pudimos iniciar sesión",
            message: error.message,
        });
    }, [error]);

    return (
        <div
            className={[
                "flex w-full max-w-none flex-col justify-center rounded-[28px] border border-neutral-white/13 p-[clamp(24px,5vw,40px)] text-left",
                "bg-[linear-gradient(160deg,var(--tc-auth-panel-top)_0%,var(--tc-auth-panel-bottom)_100%)] backdrop-blur-[18px] backdrop-saturate-[1.4]",
                "shadow-auth-panel",
            ].join(" ")}
        >
            <header className="mb-[28px] flex flex-col gap-[8px]">
                <h1 className="m-0 text-[clamp(26px,3vw,32px)] leading-[1.1] font-semibold tracking-[-0.03em] text-text-strong">
                    Bienvenido de nuevo
                </h1>
                <p className="m-0 text-[14px] leading-[1.55] text-text-muted">
                    Ingresá para volver a tu panel
                </p>
            </header>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!validateForm(event.currentTarget)) {
                        return;
                    }

                    const formData = new FormData(event.currentTarget);
                    login({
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
                    autoComplete="current-password"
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
                    loadingLabel="Ingresando…"
                    disabled={!isComplete}
                    className="mt-[24px]"
                >
                    Ingresar
                </Button>
            </form>

            <p className="m-0 mt-[24px] text-center text-[16px] text-soft">
                ¿No tenés cuenta?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-sprout hover:text-sprout-hover"
                >
                    Creá tu cuenta
                </Link>
            </p>
        </div>
    );
};

export default SingIn;
