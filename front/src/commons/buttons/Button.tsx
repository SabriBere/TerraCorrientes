import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant =
    "primary" | "glass" | "soft" | "secondary" | "danger" | "warn" | "link";
type Size = "sm" | "md" | "lg";

const baseClasses =
    "inline-flex cursor-pointer items-center justify-center gap-[18px] whitespace-nowrap rounded-full border-2 border-transparent font-[inherit] font-bold leading-none no-underline transition-[background-color,border-color,color,transform] duration-[160ms] ease-[ease] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage disabled:pointer-events-none disabled:opacity-[0.55] aria-disabled:pointer-events-none aria-disabled:opacity-[0.55]";

const variantClasses: Record<Variant, string> = {
    primary: "border-line-strong bg-lime text-ink hover:bg-lime-hover",
    secondary:
        "border-line-strong bg-raised/72 text-text-strong hover:border-soft hover:bg-raised",
    glass: "border-line-strong bg-raised/72 text-text-strong hover:border-soft hover:bg-raised",
    soft: "bg-raised text-text-strong",
    danger: "bg-error text-ink",
    warn: "bg-straw text-ink",
    link: "min-h-0 p-0 text-sprout",
};

const sizeClasses: Record<Size, string> = {
    sm: "min-h-10 px-[18px] text-sm",
    md: "min-h-[52px] px-[26px] text-base",
    lg: "min-h-[72px] px-10 text-2xl",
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
            {icon && (
                <span className="inline-flex flex-none items-center justify-center">
                    {icon}
                </span>
            )}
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
