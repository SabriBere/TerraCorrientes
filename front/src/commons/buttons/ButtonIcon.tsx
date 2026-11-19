import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "outline" | "ghost" | "primary";
type Size = "sm" | "md" | "lg";

type ButtonIconProps = Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children"
> & {
    icon: ReactNode;
    variant?: Variant;
    size?: Size;
    "aria-label": string;
};

const baseClasses =
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,border-color,color,transform] duration-[160ms] ease-[ease] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage disabled:pointer-events-none disabled:opacity-[0.55]";

const variantClasses: Record<Variant, string> = {
    outline: "border border-line-strong bg-raised/40 text-text hover:bg-raised",
    ghost: "border border-transparent bg-transparent text-soft hover:bg-raised/50 hover:text-text-strong",
    primary:
        "border-2 border-line-strong bg-lime text-ink shadow-lime hover:bg-lime-hover",
};

const sizeClasses: Record<Size, string> = {
    sm: "size-10 text-xl [&_svg]:size-5",
    md: "size-14 text-2xl [&_svg]:size-6",
    lg: "size-24 text-[32px] [&_svg]:size-8",
};

const ButtonIcon = ({
    icon,
    variant = "outline",
    size = "md",
    className,
    type = "button",
    ...buttonProps
}: ButtonIconProps) => {
    const buttonClassName = [
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <button {...buttonProps} className={buttonClassName} type={type}>
            <span
                className="inline-flex items-center justify-center"
                aria-hidden="true"
            >
                {icon}
            </span>
        </button>
    );
};

export default ButtonIcon;
