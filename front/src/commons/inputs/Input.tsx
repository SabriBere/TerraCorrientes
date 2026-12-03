"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, Lock, Mail, Search } from "@/styles/icons";
import ButtonIcon from "../buttons/ButtonIcon";

type InputType = "email" | "password" | "text" | "search";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    type: InputType;
    label: string;
    error?: string;
    required?: boolean;
    placeholder: string;
    labelEnd?: ReactNode;
    containerClassName?: string;
};

const Input = ({
    type,
    label,
    error,
    required,
    id,
    className,
    labelEnd,
    containerClassName,
    ...inputProps
}: InputProps) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const errorId = id && error ? `${id}-error` : undefined;
    const icon =
        type === "email" ? (
            <Mail />
        ) : type === "search" ? (
            <Search />
        ) : isPassword ? (
            <Lock />
        ) : null;

    return (
        <div
            className={["w-full max-w-[620px]", containerClassName]
                .filter(Boolean)
                .join(" ")}
        >
            {(label || labelEnd) && (
                <div className="mb-2 flex items-center justify-between gap-4">
                    <label
                        htmlFor={id}
                        className="block text-left text-[14px] font-semibold text-text tablet:text-[16px]"
                    >
                        {required && (
                            <span className="mr-1 text-error" aria-hidden="true">
                                *
                            </span>
                        )}
                        {label}
                    </label>
                    {labelEnd && (
                        <span className="shrink-0 text-[14px] font-normal text-soft">
                            {labelEnd}
                        </span>
                    )}
                </div>
            )}
            <div
                className={[
                    "flex min-h-[58px] w-full items-center gap-[12px]",
                    "rounded-[20px] border-2",
                    "bg-surface-sunken px-[20px]",
                    "transition-[border-color,box-shadow] duration-200",
                    error
                        ? "border-error hover:border-error focus-within:border-error focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-error)_16%,transparent)]"
                        : "border-line-strong hover:border-soft focus-within:border-sage focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-sage)_16%,transparent)]",
                ].join(" ")}
            >
                {icon && (
                    <span
                        className="flex shrink-0 text-soft [&_svg]:size-6"
                        aria-hidden="true"
                    >
                        {icon}
                    </span>
                )}
                <input
                    {...inputProps}
                    id={id}
                    type={isPassword && showPassword ? "text" : type}
                    required={required}
                    aria-invalid={error ? true : inputProps["aria-invalid"]}
                    aria-describedby={errorId ?? inputProps["aria-describedby"]}
                    className={[
                        "min-w-0 flex-1 appearance-none bg-transparent",
                        "!border-0 !outline-none !ring-0",
                        "text-[16px] text-text-strong placeholder:text-soft",
                        "focus:border-0 focus:outline-none focus:ring-0",
                        "focus-visible:border-0 focus-visible:outline-none focus-visible:ring-0",
                        "[&::-webkit-search-cancel-button]:hidden",
                        "[&::-webkit-search-decoration]:hidden",
                        className,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                />
                {isPassword && (
                    <ButtonIcon
                        type="button"
                        variant="ghost"
                        size="lg"
                        icon={showPassword ? <Eye /> : <EyeOff />}
                        aria-label={
                            showPassword
                                ? "Ocultar contraseña"
                                : "Mostrar contraseña"
                        }
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((previous) => !previous)}
                        className="size-9 hover:translate-y-0 [&_svg]:size-6"
                    />
                )}
            </div>
            {error && (
                <p
                    id={errorId}
                    role="alert"
                    className="mt-[8px] flex items-start gap-[8px] text-[14px] leading-[1.4] font-semibold text-error"
                >
                    <span
                        className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-error/20 text-[13px]"
                        aria-hidden="true"
                    >
                        !
                    </span>
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
};

export default Input;
