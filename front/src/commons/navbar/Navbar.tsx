"use client";
import { useEffect, useRef, useState } from "react";
import { Close, LogOut, Menu } from "@/styles/icons";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";
// import ButtonChips from "@/commons/buttons/ButtonChips";
import ButtonIcon from "@/commons/buttons/ButtonIcon";
import Button from "@/commons/buttons/Button";
import Link from "next/link";
import Avatar from "@/commons/avatar/Avatar";
import Skeleton from "@/commons/skeletons/Skeleton";
import useSession from "@/hooks/useSession";

type NavbarProps = {
    showLandingLinks?: boolean;
};

export default function Navbar({ showLandingLinks = false }: NavbarProps) {
    // const [language, setLanguage] = useState<string>("ES");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const { user, logout, isLoading } = useSession();

    useEffect(() => {
        if (!isUserMenuOpen) return;

        const closeUserMenu = (event: MouseEvent) => {
            if (!userMenuRef.current?.contains(event.target as Node)) {
                setIsUserMenuOpen(false);
            }
        };
        const closeUserMenuOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsUserMenuOpen(false);
        };

        document.addEventListener("mousedown", closeUserMenu);
        document.addEventListener("keydown", closeUserMenuOnEscape);

        return () => {
            document.removeEventListener("mousedown", closeUserMenu);
            document.removeEventListener("keydown", closeUserMenuOnEscape);
        };
    }, [isUserMenuOpen]);

    const navLinks = [
        { name: "Cómo funciona", href: "#como-funciona" },
        { name: "Evaluar mi terreno", href: "#evaluar-mi-terreno" },
        { name: "FAQ", href: "#faq" },
    ];

    // const languageOptions = [
    //     { label: "ES", value: "ES" },
    //     { label: "EN", value: "EN" },
    // ];

    // const handleLanguageChange = (language: string) => {
    //     setLanguage(language);
    // };

    const closeMenu = () => setIsMenuOpen(false);

    const handleLogout = async () => {
        setIsUserMenuOpen(false);
        await logout();
    };

    return (
        <header className="fixed top-0 right-0 left-0 z-50 px-[14px] py-2 max-mobile:p-1.5">
            <nav
                className="grid min-h-[70px] grid-cols-[auto_1fr_auto] items-center gap-10 rounded-full border-2 border-line bg-ink py-2.5 pr-[14px] pl-6 max-desktop:grid-cols-[1fr_auto] max-desktop:gap-4 max-mobile:min-h-16 max-mobile:gap-2 max-mobile:py-[7px] max-mobile:pr-2 max-mobile:pl-3"
                aria-label="Navegación principal"
            >
                <Link
                    className="flex items-center gap-3 border-r border-line pr-[30px] text-text-strong no-underline max-desktop:border-r-0 max-desktop:pr-0 max-mobile:gap-[9px] [&_svg]:size-[34px] max-mobile:[&_svg]:size-[38px]"
                    href="/"
                    aria-label="TerraCorrientes, inicio"
                >
                    <TerraCorrientesLogo />

                    <span className="flex flex-col leading-none">
                        <span className="text-xl font-bold tracking-[-0.035em] max-mobile:text-[17px]">
                            TerraCorrientes
                        </span>
                        <span className="mt-[5px] font-mono text-[9px] font-semibold tracking-[0.2em] text-grass uppercase max-mobile:mt-1 max-mobile:text-[7px] max-mobile:tracking-[0.14em]">
                            Inteligencia territorial
                        </span>
                    </span>
                </Link>

                <div className="flex items-center gap-5 max-desktop:hidden">
                    {showLandingLinks &&
                        navLinks.map((link) => (
                            <Button
                                key={link.href}
                                className="rounded-[30px] px-5 py-3 font-mono text-[13px] font-semibold tracking-[0.12em] text-soft uppercase hover:bg-raised hover:text-text-strong"
                                variant="link"
                                size="sm"
                                href={link.href}
                            >
                                {link.name}
                            </Button>
                        ))}
                </div>

                <div className="flex items-center gap-9 max-desktop:hidden">
                    {/* <ButtonChips
                        options={languageOptions}
                        value={language}
                        onChange={handleLanguageChange}
                        ariaLabel="Seleccionar idioma"
                    /> */}

                    {isLoading ? (
                        <div
                            className="flex items-center gap-[12px]"
                            aria-hidden="true"
                        >
                            <Skeleton width={133} height={48} radius="999px" />
                            <Skeleton width={44} height={44} radius="999px" />
                        </div>
                    ) : user ? (
                        <div
                            ref={userMenuRef}
                            className="relative flex items-center gap-[12px]"
                        >
                            <Button
                                href="/dashboard"
                                size="md"
                                variant="primary"
                            >
                                Ir a mi panel
                            </Button>
                            <button
                                type="button"
                                aria-label={`Abrir menú de ${user.name}`}
                                aria-expanded={isUserMenuOpen}
                                aria-controls="navbar-user-menu"
                                onClick={() =>
                                    setIsUserMenuOpen((isOpen) => !isOpen)
                                }
                                className="cursor-pointer rounded-full shadow-[0_0_0_2px_var(--tc-ink),0_0_0_4px_var(--tc-lime)] transition-transform hover:-translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
                            >
                                <Avatar name={user.name} size={44} />
                            </button>

                            {isUserMenuOpen && (
                                <div
                                    id="navbar-user-menu"
                                    className="absolute top-[calc(100%+14px)] right-0 z-30 w-[248px] overflow-hidden rounded-[22px] border border-line bg-surface-sunken p-[14px] text-left shadow-card"
                                >
                                    <div className="border-b border-line px-[4px] pb-[14px]">
                                        <strong className="block truncate text-[14px] text-text-strong">
                                            {user.name}
                                        </strong>
                                        <span className="block truncate text-[12px] text-soft">
                                            {user.email}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-[2px] pt-[8px]">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex cursor-pointer items-center gap-[10px] rounded-[12px] px-[4px] py-[10px] text-left text-[14px] font-semibold text-straw hover:bg-raised hover:text-user-fg focus-visible:outline-2 focus-visible:outline-sage [&_svg]:size-[17px]"
                                        >
                                            <LogOut /> Cerrar sesión
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Button
                                className="rounded-[30px] px-[18px] py-3 text-base font-semibold text-text-strong transition-colors duration-150 hover:bg-raised"
                                variant="link"
                                size="md"
                                href="/login"
                            >
                                Ingresar
                            </Button>
                            <Button
                                className="[box-shadow:6px_0_0_var(--tc-raised)]"
                                variant="primary"
                                size="md"
                                href="/register"
                            >
                                Crear cuenta
                            </Button>
                        </>
                    )}
                </div>

                <div className="hidden max-desktop:block">
                    <ButtonIcon
                        className="size-[58px] [&_svg]:size-[26px] max-mobile:size-12 max-mobile:[&_svg]:size-[22px]"
                        variant="outline"
                        size="md"
                        icon={isMenuOpen ? <Close /> : <Menu />}
                        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={isMenuOpen}
                        aria-controls="responsive-menu"
                        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                    />
                </div>
            </nav>

            <div
                id="responsive-menu"
                className={
                    isMenuOpen
                        ? "absolute top-[calc(100%+2px)] right-[14px] left-[14px] flex flex-col gap-6 rounded-3xl border border-line bg-ink p-6 desktop:hidden max-mobile:right-1.5 max-mobile:left-1.5 max-mobile:gap-5 max-mobile:p-[18px]"
                        : "hidden"
                }
            >
                {showLandingLinks && (
                    <div className="flex flex-col">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                className="rounded-[20px] left-3 px-3 py-[14px] font-mono text-[13px] font-semibold tracking-[0.12em] text-text uppercase no-underline hover:bg-raised hover:text-text-strong"
                                href={link.href}
                                onClick={closeMenu}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>
                )}

                <div
                    className={[
                        "flex items-center justify-between gap-6 max-mobile:flex-col max-mobile:items-stretch max-mobile:gap-[18px]",
                        showLandingLinks ? "border-t border-line pt-5" : "",
                    ].join(" ")}
                >
                    {/* <ButtonChips
                        options={languageOptions}
                        value={language}
                        onChange={handleLanguageChange}
                        ariaLabel="Seleccionar idioma"
                        className="self-start"
                    /> */}

                    {user ? (
                        <Link
                            href="/dashboard"
                            onClick={closeMenu}
                            className="flex min-w-0 items-center gap-[12px] rounded-[18px] border border-line bg-surface-sunken px-[14px] py-[10px] text-text-strong no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
                        >
                            <Avatar name={user.name} size={40} />
                            <span className="min-w-0">
                                <strong className="block truncate text-[14px]">
                                    {user.name}
                                </strong>
                                <small className="block truncate text-[12px] font-normal text-soft">
                                    {user.email}
                                </small>
                            </span>
                        </Link>
                    ) : (
                        <div
                            className="flex items-center gap-6 max-mobile:justify-between max-mobile:gap-3"
                            onClick={closeMenu}
                        >
                            <Button
                                className="rounded-[30px] px-[18px] py-3 text-base font-semibold text-text-strong transition-colors duration-150 hover:bg-raised"
                                variant="link"
                                size="md"
                                href="/login"
                            >
                                Ingresar
                            </Button>
                            <Button
                                className="[box-shadow:6px_0_0_var(--tc-raised)] max-mobile:min-h-[42px] max-mobile:px-[18px] max-mobile:text-sm"
                                variant="primary"
                                size="md"
                                href="/register"
                            >
                                Crear cuenta
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
