"use client";
import type { ReactNode } from "react";
import Link from "next/link";

export type EmptyStateTone = "green" | "amber" | "muted" | "warm";

export type EmptyStateAction = {
    label: string;
    href?: string;
    onClick?: () => void;
    variant?: "primary" | "secondary" | "outline" | "ghost" | "neutral";
};

type EmptyStateProps = {
    eyebrow: string;
    icon: ReactNode;
    title: string;
    description: string;
    tone?: EmptyStateTone;
    actions?: EmptyStateAction[];
    className?: string;
};

const toneClasses: Record<
    EmptyStateTone,
    { background: string; eyebrow: string; description: string; hover: string }
> = {
    green: {
        background:
            "bg-[radial-gradient(130%_75%_at_50%_-18%,#a8ca8066_0%,transparent_62%),linear-gradient(180deg,#131a15_0%,#080b09_62%,#060807_100%)]",
        eyebrow: "text-[#87968a]",
        description: "text-[#9aa49b]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#a8ca8088,0_0_40px_-6px_#a8ca8088,inset_0_1px_0_#ffffff59,inset_0_-1px_0_#ffffff12,inset_0_0_36px_#ffffff0a,0_40px_80px_#000000d9]",
    },
    amber: {
        background:
            "bg-[radial-gradient(130%_75%_at_50%_-18%,#e2c27a66_0%,transparent_62%),linear-gradient(180deg,#131a15_0%,#080b09_62%,#060807_100%)]",
        eyebrow: "text-[#87968a]",
        description: "text-[#9aa49b]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#e2c27a88,0_0_40px_-6px_#e2c27a88,inset_0_1px_0_#ffffff59,inset_0_-1px_0_#ffffff12,inset_0_0_36px_#ffffff0a,0_40px_80px_#000000d9]",
    },
    muted: {
        background:
            "bg-[radial-gradient(130%_75%_at_50%_-18%,#9aa49b66_0%,transparent_62%),linear-gradient(180deg,#131a15_0%,#080b09_62%,#060807_100%)]",
        eyebrow: "text-[#87968a]",
        description: "text-[#9aa49b]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#9aa49b88,0_0_40px_-6px_#9aa49b88,inset_0_1px_0_#ffffff59,inset_0_-1px_0_#ffffff12,inset_0_0_36px_#ffffff0a,0_40px_80px_#000000d9]",
    },
    warm: {
        background:
            "bg-[radial-gradient(130%_75%_at_50%_-18%,#e2c27a66_0%,transparent_62%),linear-gradient(180deg,#1d1912_0%,#0d0b08_62%,#0a0907_100%)]",
        eyebrow: "text-[#a08c68]",
        description: "text-[#c9b48e]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#e2c27a88,0_0_40px_-6px_#e2c27a88,inset_0_1px_0_#ffffff59,inset_0_-1px_0_#ffffff12,inset_0_0_36px_#ffffff0a,0_40px_80px_#000000d9]",
    },
};

const actionClasses: Record<
    NonNullable<EmptyStateAction["variant"]>,
    string
> = {
    primary:
        "rounded-[12px] border border-transparent bg-[#b5d392] px-[16px] py-[11px] font-semibold text-[#172218] hover:bg-[#d0e6b2]",
    secondary:
        "rounded-[12px] border border-[#586950] bg-[#1d2a20] px-[16px] py-[11px] font-semibold text-[#e4f4ca] hover:border-[#a8ca80] hover:text-white",
    outline:
        "rounded-[12px] border border-[#8a7246] px-[16px] py-[11px] font-semibold text-[#f0dcb4] hover:border-[#e2c27a] hover:text-white",
    ghost: "rounded-full border border-[#3c453b] px-[14px] py-[10px] font-bold text-[#d2d8cd] hover:border-[#a8ca80] hover:text-white",
    neutral:
        "rounded-[12px] border border-[#5a6655] px-[16px] py-[11px] font-bold text-[#e6eadf] hover:border-[#a8ca80]",
};

const actionBaseClasses =
    "inline-flex cursor-pointer items-center justify-center text-[13px] leading-none no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8ca80]";

const EmptyState = ({
    eyebrow,
    icon,
    title,
    description,
    tone = "green",
    actions = [],
    className = "",
}: EmptyStateProps) => {
    const styles = toneClasses[tone];

    return (
        <article
            className={[
                "relative top-0 m-[8px] flex min-h-[270px] flex-col items-start gap-[12px] rounded-[26px] border border-[#ffffff2e] px-[24px] py-[28px]",
                "shadow-[0_0_0_6px_#1d241f,0_0_0_7px_#ffffff24,inset_0_1px_0_#ffffff40,inset_0_-1px_0_#ffffff0d,inset_0_0_36px_#ffffff07,0_30px_70px_#000000c7]",
                "transition-[top,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(.2,.7,.2,1)]",
                "hover:top-[-5px] hover:border-[#ffffff4d]",
                "motion-reduce:transition-none motion-reduce:hover:top-0",
                styles.background,
                styles.hover,
                className,
            ].join(" ")}
        >
            <span className={`text-[11px] font-bold ${styles.eyebrow}`}>
                {eyebrow}
            </span>
            <span className="flex size-[40px] items-center justify-center">
                {icon}
            </span>
            <h3 className="text-[18px] font-semibold text-[#f2f0e9]">
                {title}
            </h3>
            <p className={`text-[14px] leading-[1.6] ${styles.description}`}>
                {description}
            </p>

            {!!actions.length && (
                <div className="mt-auto flex flex-wrap gap-[8px] pt-[4px]">
                    {actions.slice(0, 2).map((action) => {
                        const actionClassName = `${actionBaseClasses} ${actionClasses[action.variant ?? "primary"]}`;

                        return action.href ? (
                            <Link
                                key={`${action.label}-${action.href}`}
                                href={action.href}
                                onClick={action.onClick}
                                className={actionClassName}
                            >
                                {action.label}
                            </Link>
                        ) : (
                            <button
                                key={action.label}
                                type="button"
                                onClick={action.onClick}
                                className={actionClassName}
                            >
                                {action.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </article>
    );
};

export default EmptyState;
