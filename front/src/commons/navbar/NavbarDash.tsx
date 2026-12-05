"use client";
import { usePathname } from "next/navigation";
import { Close, Menu } from "@/styles/icons";
import ButtonIcon from "@/commons/buttons/ButtonIcon";
import Breadcrums from "@/commons/breadcrumbs/Breadcrums";
import { getSectionLabel } from "@/commons/navbar/Sidebar";


type NavbarDashProps = {
    menuOpen: boolean;
    onToggleMenu: () => void;
};

const NavbarDash = ({ menuOpen, onToggleMenu }: NavbarDashProps) => {
    const pathname = usePathname();
    const label = getSectionLabel(pathname);

    return (
        <header
            className={[
                "fixed top-[12px] right-[12px] left-[12px] z-[45] flex h-[58px] items-center justify-between gap-[12px] nav:hidden",
                "rounded-full border border-[var(--tc-nav-dashboard-border)] bg-[var(--tc-nav-dashboard-bg)] pr-[8px] pl-[12px]",
                "shadow-[inset_0_1px_0_var(--tc-nav-dashboard-highlight),0_14px_40px_var(--tc-nav-dashboard-shadow)] backdrop-blur-[14px]",
            ].join(" ")}
        >
            <Breadcrums title={label} />

            <ButtonIcon
                id="dashboard-menu-button"
                icon={menuOpen ? <Close /> : <Menu />}
                variant="ghost"
                size="md"
                onClick={onToggleMenu}
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuOpen}
                aria-controls="dashboard-drawer"
                className={`size-[42px] !border !border-[var(--tc-nav-control-border)] !bg-[var(--tc-nav-control-bg)] !text-[var(--tc-nav-control-text)] hover:!border-sage hover:!text-neutral-white [&_svg]:size-[18px] ${menuOpen ? "invisible" : "visible"}`}
            />
        </header>
    );
};

export default NavbarDash;
