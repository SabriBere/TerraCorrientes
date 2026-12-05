import type { CSSProperties } from "react";

type SkeletonProps = {
    width: CSSProperties["width"];
    height: CSSProperties["height"];
    radius?: CSSProperties["borderRadius"];
    className?: string;
};

export default function Skeleton({
    width,
    height,
    radius = 0,
    className = "",
}: SkeletonProps) {
    return (
        <span
            aria-hidden="true"
            style={{ width, height, borderRadius: radius }}
            className={[
                "relative block shrink-0 overflow-hidden bg-sk-base",
                "after:absolute after:inset-0 after:-translate-x-full",
                "after:bg-[linear-gradient(90deg,transparent_0%,var(--tc-sk-shine-sage)_45%,var(--tc-sk-shine-white)_50%,var(--tc-sk-shine-sage)_55%,transparent_100%)]",
                "after:animate-sk-shine",
                "motion-reduce:animate-sk-pulse motion-reduce:after:animate-none motion-reduce:after:opacity-0",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        />
    );
}
