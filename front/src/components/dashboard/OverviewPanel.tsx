import type { ReactNode } from "react";
import { ArrowRight } from "@/styles/icons";
import Link from "next/link";

type OverviewPanelProps = {
    title: string;
    href: string;
    actionLabel?: string;
    className?: string;
    children: ReactNode;
};

const panelClasses = [
    "rounded-[28px] border border-neutral-white/20",
    "bg-[radial-gradient(130%_75%_at_50%_-18%,color-mix(in_srgb,var(--tc-sage)_45%,transparent)_0%,color-mix(in_srgb,var(--tc-sage)_8%,transparent)_45%,transparent_68%),linear-gradient(180deg,var(--tc-sk-dev-top)_0%,var(--tc-sk-dev-middle)_62%,var(--tc-sk-dev-bottom)_100%)]",
    "p-[22px] backdrop-blur-[16px]",
    "shadow-[0_0_0_6px_var(--tc-sk-dev-ring),0_0_0_7px_var(--tc-sk-dev-ring-line),inset_0_1px_0_var(--tc-avatar-inset),inset_0_-1px_0_var(--tc-nav-control-bg),0_34px_80px_var(--tc-sk-dev-shadow)]",
    "transition-[translate,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(.2,.7,.2,1)]",
    "hover:-translate-y-[6px] hover:border-neutral-white/30 hover:shadow-[0_0_0_6px_var(--tc-sidebar-icon-hover-bg),0_0_0_7px_var(--tc-sidebar-icon-active-glow),0_0_40px_-6px_var(--tc-sidebar-icon-active-glow),inset_0_1px_0_var(--tc-avatar-inset),0_44px_90px_var(--tc-nav-dashboard-shadow)]",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
].join(" ");

const OverviewPanel = ({
    title,
    href,
    actionLabel = "Ver todas",
    className = "",
    children,
}: OverviewPanelProps) => (
    <article className={`${panelClasses} ${className}`}>
        <header className="mb-[16px] flex items-center justify-between gap-[16px]">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-text-strong">
                {title}
            </h2>
            <Link
                href={href}
                className="inline-flex shrink-0 items-center gap-[5px] text-[12px] font-semibold text-sprout no-underline transition-colors hover:text-lime focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
            >
                {actionLabel}
                <ArrowRight width={14} height={14} aria-hidden="true" />
            </Link>
        </header>
        {children}
    </article>
);

export default OverviewPanel;
