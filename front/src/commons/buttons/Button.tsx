import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import Loader from "@/styles/icons/Loader";

type Variant =
    "primary" | "glass" | "soft" | "secondary" | "danger" | "warn" | "link";
type Size = "sm" | "md" | "lg";

const baseClasses =
    "inline-flex cursor-pointer items-center justify-center gap-[18px] whitespace-nowrap rounded-full border-2 border-transparent font-[inherit] font-bold leading-none no-underline transition-[background-color,border-color,color,transform] duration-[160ms] ease-[ease] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-[0.55] disabled:hover:translate-y-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-[0.55] aria-disabled:hover:translate-y-0";

const variantClasses: Record<Variant, string> = {
    primary: "border-line-strong bg-lime text-ink hover:bg-lime-hover",
    secondary:
        "border-line-strong bg-raised/72 text-text-strong hover:border-soft hover:bg-raised",
    glass: [
        "border-sage/65",
        "bg-[linear-gradient(135deg,var(--tc-sk-glass-top)_0%,var(--tc-sk-glass-bottom)_55%,var(--tc-sk-glass-top)_100%)]",
        "text-text-strong backdrop-blur-[18px] backdrop-saturate-[1.5]",
        "shadow-[inset_0_1px_0_var(--tc-sk-glass-inset),inset_0_-1px_0_var(--tc-sk-glass-border),0_14px_32px_color-mix(in_srgb,var(--tc-night)_35%,transparent)]",
        "hover:border-[var(--tc-sk-glass-inset)] hover:bg-raised/45",
    ].join(" "),
    soft: "bg-raised text-text-strong",
    danger: "bg-error text-ink",
    warn: "bg-straw text-ink",
    link: "min-h-0 p-0 text-sprout",
};

const sizeClasses: Record<Size, string> = {
    sm: "min-h-9 px-4 text-sm",
    md: "min-h-11 px-6 text-base",
    lg: "min-h-13 px-8 text-xl",
};

const linkSizeClasses: Record<Size, string> = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    variant?: Variant;
    size?: Size;
    icon?: ReactNode;
    href?: string;
    loading?: boolean;
    loadingLabel?: string;
    fullWidth?: boolean;
};

export default function Button({
    children,
    variant = "primary",
    size = "md",
    icon,
    href,
    loading = false,
    loadingLabel = "Cargando…",
    fullWidth = false,
    className,
    disabled,
    type = "button",
    ...buttonProps
}: ButtonProps) {
    const buttonClassName = [
        baseClasses,
        variantClasses[variant],
        variant === "link" ? linkSizeClasses[size] : sizeClasses[size],
        fullWidth ? "w-full" : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    const content = (
        <>
            {loading ? (
                <span
                    className="inline-flex flex-none items-center justify-center"
                    aria-hidden="true"
                >
                    <Loader width={24} height={24} strokeWidth={2} />
                </span>
            ) : (
                icon && (
                    <span
                        className="inline-flex flex-none items-center justify-center"
                        aria-hidden="true"
                    >
                        {icon}
                    </span>
                )
            )}

            <span>{loading ? loadingLabel : children}</span>
        </>
    );

    if (href) {
        if (disabled || loading) {
            return (
                <span
                    className={buttonClassName}
                    role="link"
                    aria-disabled="true"
                    aria-busy={loading}
                >
                    {content}
                </span>
            );
        }

        return (
            <Link className={buttonClassName} href={href}>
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
            aria-busy={loading}
        >
            {content}
        </button>
    );
}
