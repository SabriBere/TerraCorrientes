import Link from "next/link";
import type { ComponentType } from "react";

type IconProps = {
    width?: number;
    height?: number;
    color?: string;
};

type SidebarNavButtonProps = {
    href?: string;
    icon: ComponentType<IconProps>;
    label: string;
    active?: boolean;
    disabled?: boolean;
    badge?: string;
    onClick?: () => void;
};

const SidebarNavButton = ({
    href,
    icon: Icon,
    label,
    active = false,
    disabled = false,
    badge,
    onClick,
}: SidebarNavButtonProps) => {
    const className = [
        "group relative flex items-center gap-[16px] rounded-full py-[5px] pr-[14px] pl-[5px] text-[14.5px] transition-colors",
        disabled
            ? "cursor-not-allowed font-medium text-muted"
            : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
        !disabled && active
            ? "bg-[var(--tc-sidebar-item-active-bg)] font-semibold text-text-strong"
            : !disabled
              ? "font-medium text-soft hover:bg-[var(--tc-sidebar-item-hover-bg)] hover:text-text-strong"
              : "",
    ].join(" ");

    const content = (
        <>
            {!disabled && active && (
                <span className="absolute top-1/2 -left-[12px] h-[22px] w-[3px] -translate-y-1/2 rounded-r-[3px] bg-lime" />
            )}

            <span
                className={[
                    "grid size-[44px] shrink-0 place-items-center rounded-full border",
                    disabled
                        ? "border-[var(--tc-sidebar-icon-border)] bg-[var(--tc-sidebar-icon-bg)] text-muted"
                        : active
                          ? "border-transparent bg-lime text-ink shadow-[0_0_0_4px_var(--tc-sidebar-icon-active-ring),0_8px_22px_var(--tc-sidebar-icon-active-glow)]"
                          : "border-[var(--tc-sidebar-icon-border)] bg-[var(--tc-sidebar-icon-bg)] text-soft group-hover:bg-[var(--tc-sidebar-icon-hover-bg)] group-hover:text-lime",
                ].join(" ")}
            >
                <Icon width={20} height={20} color="currentColor" />
            </span>

            <span
                className={[
                    "min-w-0 flex-1",
                    badge ? "flex flex-col items-start gap-[6px]" : "",
                ].join(" ")}
            >
                <span className="leading-tight">{label}</span>
                {badge && (
                    <span className="rounded-full border border-earth/50 bg-earth/20 px-[7px] py-[3px] text-[9px] leading-none font-semibold tracking-[0.04em] text-straw">
                        {badge}
                    </span>
                )}
            </span>
        </>
    );

    if (disabled || !href) {
        return (
            <span role="link" aria-disabled="true" className={className}>
                {content}
            </span>
        );
    }

    return (
        <Link
            href={href}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className={className}
        >
            {content}
        </Link>
    );
};

export default SidebarNavButton;
