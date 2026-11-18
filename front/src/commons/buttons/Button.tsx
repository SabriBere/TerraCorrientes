"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import styles from "./button.module.css";

type Variant =
    "primary" | "glass" | "soft" | "secondary" | "danger" | "warn" | "link";
type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    variant?: Variant;
    size?: Size;
    icon?: ReactNode;
    href?: string;
    loading?: boolean;
    fullWidth?: boolean;
};

export default function Button({
    children,
    variant = "primary",
    size = "md",
    icon,
    href,
    loading = false,
    fullWidth = false,
    className,
    disabled,
    type = "button",
    ...buttonProps
}: ButtonProps) {
    const buttonClassName = [
        styles.button,
        styles[variant],
        styles[size],
        fullWidth ? styles.fullWidth : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    const content = (
        <>
            {icon && <span className={styles.icon}>{icon}</span>}
            <span>{loading ? "Cargando…" : children}</span>
        </>
    );

    if (href) {
        return (
            <Link
                className={buttonClassName}
                href={href}
                aria-disabled={disabled || loading}
                tabIndex={disabled || loading ? -1 : undefined}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            {...buttonProps}
            className={buttonClassName}
            type={type}
            disabled={disabled || loading}
        >
            {content}
        </button>
    );
}
