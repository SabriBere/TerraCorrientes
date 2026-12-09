"use client";

import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { Clock, Close, Home, LogOut, MapFolded, Terrain } from "@/styles/icons";
import useSession from "@/hooks/useSession";
import ButtonIcon from "@/commons/buttons/ButtonIcon";
import SidebarNavButton from "@/commons/buttons/SidebarNavButton";
import Breadcrums from "../breadcrumbs/Breadcrums";
import packageJson from "../../../package.json";

type IconProps = { width?: number; height?: number; color?: string };

export const navSections: {
    key: string;
    label: string;
    href?: string;
    icon: ComponentType<IconProps>;
    disabled?: boolean;
    badge?: string;
}[] = [
    { key: "panel", label: "Panel", href: "/dashboard", icon: Home },
    { key: "terrenos", label: "Mis terrenos", href: "/parcels", icon: Terrain },
    {
        key: "explorar",
        label: "Explorador",
        icon: MapFolded,
        disabled: true,
        badge: "Próximamente",
    },
    {
        key: "analisis",
        label: "Análisis e historial",
        icon: Clock,
        disabled: true,
        badge: "Próximamente",
    },
];

export const getSectionLabel = (pathname: string) => {
    const match = [...navSections]
        .sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0))
        .find(
            (section) =>
                section.href &&
                (pathname === section.href ||
                    pathname.startsWith(`${section.href}/`))
        );

    return match?.label ?? "Panel";
};

type SidebarProps = {
    id?: string;
    className?: string;
    user?: { name: string; email: string };
    onClose?: () => void;
    onNavigate?: () => void;
};

const initials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("");

const Sidebar = ({
    id,
    className = "",
    user,
    onClose,
    onNavigate,
}: SidebarProps) => {
    const pathname = usePathname();
    const label = getSectionLabel(pathname);
    const { user: sessionUser, logout } = useSession();
    const currentUser = user ?? sessionUser ?? { name: "Usuario", email: "" };

    const handleLogout = async () => {
        await logout();
        onNavigate?.();
    };

    return (
        <aside
            id={id}
            className={[
                "flex w-[236px] flex-col gap-[14px] rounded-[30px] border border-[#ffffff12] bg-[#050706] px-[12px] pt-[18px] pb-[14px]",
                "shadow-[inset_0_1px_0_#ffffff0f,0_30px_70px_#000000cc]",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            {/* Logo */}
            <div className="flex min-h-[56px] items-center justify-between gap-[8px]">
                <Breadcrums title={label} />
                {onClose && (
                    <ButtonIcon
                        icon={<Close />}
                        variant="primary"
                        size="sm"
                        className="size-[44px] text-ink shadow-[0_0_0_4px_var(--tc-sidebar-icon-active-ring),0_8px_22px_var(--tc-sidebar-icon-active-glow)] hover:bg-lime-hover hover:text-ink"
                        aria-label="Cerrar menú"
                        onClick={onClose}
                    />
                )}
            </div>

            <span className="mx-[8px] mb-[14px] h-px bg-[linear-gradient(90deg,transparent,#ffffff14,transparent)]" />

            {/* Navegación */}
            <nav
                aria-label="Navegación del panel"
                className="flex flex-col gap-[20px]"
            >
                {navSections.map((section) => {
                    const isActive = section.href
                        ? section.key === "panel"
                            ? pathname === section.href
                            : pathname === section.href ||
                              pathname.startsWith(`${section.href}/`)
                        : false;
                    return (
                        <SidebarNavButton
                            key={section.key}
                            href={section.href}
                            icon={section.icon}
                            label={section.label}
                            active={!section.disabled && isActive}
                            disabled={section.disabled}
                            badge={section.badge}
                            onClick={onNavigate}
                        />
                    );
                })}
            </nav>

            {/* Usuario */}
            <div className="mt-auto">
                <div className="flex items-center gap-[10px] rounded-[20px] border border-[#ffffff10] bg-[#0e1411] p-[12px]">
                    <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#c9a57a] text-[12px] font-semibold text-[#1d150c] shadow-[0_0_0_2px_#050706,0_0_0_3.5px_#c8f06a]">
                        {initials(currentUser.name)}
                    </span>
                    <span className="min-w-0">
                        <strong className="block truncate text-[14px] text-[#f2f0e9]">
                            {currentUser.name}
                        </strong>
                        <small className="block truncate text-[12px] text-[#9aa49b]">
                            {currentUser.email}
                        </small>
                    </span>
                </div>
                <div className="mb-[18px] flex flex-col items-center gap-[12px] pt-[20px] text-[14px] font-semibold">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center justify-center gap-[8px] rounded-[12px] border border-user-line bg-user-bg px-[18px] py-[10px] text-user-fg transition-colors hover:bg-earth hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage [&_svg]:size-[18px]"
                    >
                        <LogOut /> Cerrar sesión
                    </button>
                    <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#f2f0e9]">
                        v.{packageJson.version}
                    </span>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
