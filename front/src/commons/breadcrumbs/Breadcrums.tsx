import type { ReactNode } from "react";
import Link from "next/link";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";

type BreadcrumsProps = {
    title: string;
    href?: string;
    subtitle?: string;
    icon?: ReactNode;
    className?: string;
};

const Breadcrums = ({
    title,
    href = "/dashboard",
    subtitle = "TERRACORRIENTES",
    icon = <TerraCorrientesLogo />,
    className = "",
}: BreadcrumsProps) => (
    <Link
        href={href}
        className={[
            "flex min-w-0 items-center gap-[10px] text-text-strong no-underline focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
            className,
        ]
            .filter(Boolean)
            .join(" ")}
    >
        <span className="flex size-[32px] shrink-0 items-center justify-center [&_svg]:size-[32px]">
            {icon}
        </span>

        <span className="flex min-w-0 flex-col gap-[3px] whitespace-nowrap">
            <strong className="truncate text-[16px] leading-none font-semibold tracking-[-0.5px]">
                {title}
            </strong>
            {subtitle && (
                <small className="text-[8.5px] leading-none font-bold tracking-[2px] text-sprout">
                    {subtitle}
                </small>
            )}
        </span>
    </Link>
);

export default Breadcrums;
