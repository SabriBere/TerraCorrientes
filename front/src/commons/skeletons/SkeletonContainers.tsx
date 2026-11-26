import type { HTMLAttributes } from "react";

export const glassSkeletonClasses = [
    "border border-[var(--tc-sk-glass-border)]",
    "bg-[linear-gradient(135deg,var(--tc-sk-glass-top),var(--tc-sk-glass-bottom))]",
    "shadow-[inset_0_1px_0_var(--tc-sk-glass-inset)]",
].join(" ");

export const devSkeletonClasses = [
    "m-[8px] rounded-[28px] border border-[var(--tc-sk-dev-border)] p-[22px]",
    "bg-[radial-gradient(130%_75%_at_50%_-18%,var(--tc-sk-dev-glow)_0%,transparent_62%),linear-gradient(180deg,var(--tc-sk-dev-top)_0%,var(--tc-sk-dev-middle)_62%,var(--tc-sk-dev-bottom)_100%)]",
    "shadow-[0_0_0_6px_var(--tc-sk-dev-ring),0_0_0_7px_var(--tc-sk-dev-ring-line),inset_0_1px_0_var(--tc-sk-dev-inset),0_30px_70px_var(--tc-sk-dev-shadow)]",
].join(" ");

type ContainerProps = HTMLAttributes<HTMLElement>;

export function GlassSkeletonContainer({
    className = "",
    ...props
}: ContainerProps) {
    return (
        <article
            {...props}
            className={`${glassSkeletonClasses} ${className}`}
        />
    );
}

export function DevSkeletonContainer({
    className = "",
    ...props
}: ContainerProps) {
    return (
        <section
            {...props}
            className={`${devSkeletonClasses} ${className}`}
        />
    );
}
