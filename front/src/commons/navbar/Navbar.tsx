"use client";
import { useState } from "react";
import { Close, Menu } from "@/styles/icons";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";
import ButtonChips from "@/commons/buttons/ButtonChips";
import ButtonIcon from "@/commons/buttons/ButtonIcon";
import Button from "@/commons/buttons/Button";
import Link from "next/link";

type NavbarProps = {
    showLandingLinks?: boolean;
};

export default function Navbar({ showLandingLinks = false }: NavbarProps) {
    const [language, setLanguage] = useState<string>("ES");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { name: "Cómo funciona", href: "#como-funciona" },
        { name: "Explorar mapa", href: "#explorar-mapa" },
        { name: "FAQ", href: "#faq" },
    ];

    const languageOptions = [
        { label: "ES", value: "ES" },
        { label: "EN", value: "EN" },
    ];

    const handleLanguageChange = (language: string) => {
        setLanguage(language);
    };

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="sticky top-0 z-20 -mb-[86px] px-[14px] py-2 max-mobile:-mb-[76px] max-mobile:p-1.5">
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
                    <ButtonChips
                        options={languageOptions}
                        value={language}
                        onChange={handleLanguageChange}
                        ariaLabel="Seleccionar idioma"
                    />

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
                    <ButtonChips
                        options={languageOptions}
                        value={language}
                        onChange={handleLanguageChange}
                        ariaLabel="Seleccionar idioma"
                        className="self-start"
                    />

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
                </div>
            </div>
        </header>
    );
}
