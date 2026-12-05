import Link from "next/link";
import type { ReactNode } from "react";

type StepStatus = "available" | "prototype";

type StepCardProps = {
    title: string;
    description: string;
    status: StepStatus;
    /** Texto del pie, ej. "Con cuenta" / "Sin cuenta" */
    note?: string;
    noteIcon?: ReactNode;
    href?: string;
    actionLabel?: string;
};

const statusStyles: Record<
    StepStatus,
    { label: string; pill: string; glow: string; hover: string }
> = {
    available: {
        label: "Disponible",
        pill: "border border-[#586950] bg-[#1d2a20] text-[#c3d9a7]",
        glow: "bg-[radial-gradient(130%_75%_at_50%_-18%,#a8ca8073_0%,#a8ca8014_45%,transparent_68%),linear-gradient(180deg,#131a15_0%,#080b09_62%,#060807_100%)]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#c8f06a66,0_0_40px_-6px_#c8f06a66,inset_0_1px_0_#ffffff59,0_44px_90px_#000000d9]",
    },
    prototype: {
        label: "Prototipo",
        pill: "border border-dashed border-[#8a7246] text-[#dfc59c]",
        glow: "bg-[radial-gradient(130%_75%_at_50%_-18%,#d5b76c66_0%,#d5b76c14_45%,transparent_68%),linear-gradient(180deg,#131a15_0%,#080b09_62%,#060807_100%)]",
        hover: "hover:shadow-[0_0_0_6px_#222a24,0_0_0_7px_#e2c27a66,0_0_40px_-6px_#e2c27a66,inset_0_1px_0_#ffffff59,0_44px_90px_#000000d9]",
    },
};

export default function StepCard({
    title,
    description,
    status,
    note,
    noteIcon,
    href,
    actionLabel = "Abrir →",
}: StepCardProps) {
    const style = statusStyles[status];

    return (
        <article
            className={[
                "relative m-[8px] flex min-h-[260px] flex-col gap-[12px] rounded-[28px] border border-white/20 p-[28px]",
                "shadow-[0_0_0_6px_#1d241f,0_0_0_7px_#ffffff24,inset_0_1px_0_#ffffff40,inset_0_-1px_0_#ffffff0d,0_34px_80px_#000000c7]",
                "transition-[translate,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(.2,.7,.2,1)]",
                "hover:-translate-y-[6px] hover:border-white/30",
                "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                style.glow,
                style.hover,
            ].join(" ")}
        >
            <span className="flex justify-end">
                <span
                    className={`rounded-full px-[9px] py-[4px] text-[11px] font-semibold ${style.pill}`}
                >
                    {style.label}
                </span>
            </span>

            <h3 className="m-0 text-[22px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#f2f0e9]">
                {title}
            </h3>

            <p className="m-0 text-[14px] leading-[1.6] text-[#a9b3a6]">
                {description}
            </p>

            {(note || href) && (
                <footer className="mt-auto flex items-center gap-[6px] pt-[8px] text-[12px] font-bold text-[#dfc59c]">
                    {noteIcon}
                    {note}
                    {href && status === "available" && (
                        <Link
                            href={href}
                            className="ml-auto rounded-[4px] text-[#c3d9a7] hover:text-[#e4f4ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                        >
                            {actionLabel}
                        </Link>
                    )}
                </footer>
            )}
        </article>
    );
}
