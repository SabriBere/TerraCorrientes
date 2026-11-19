"use client";
import { useState } from "react";
import { Close, Menu } from "@/styles/icons";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";
import Button from "@/commons/buttons/Button";
import Link from "next/link";
import styles from "./navbar.module.css";

export default function Navbar() {
    const [language, setLanguage] = useState<string>("ES");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { name: "Cómo funciona", href: "#como-funciona" },
        { name: "Explorar mapa", href: "#explorar-mapa" },
        { name: "FAQ", href: "#faq" },
    ];

    const handleLanguageChange = (language: string) => {
        setLanguage(language);
    };

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className={styles.header}>
            <nav className={styles.navbar} aria-label="Navegación principal">
                <Link
                    className={styles.logo}
                    href="/"
                    aria-label="TerraCorrientes, inicio"
                >
                    <TerraCorrientesLogo />

                    <span className={styles.brandText}>
                        <span className={styles.brandName}>
                            TerraCorrientes
                        </span>
                        <span className={styles.brandSubtitle}>
                            Inteligencia territorial
                        </span>
                    </span>
                </Link>

                <div className={styles.navLinks}>
                    {navLinks.map((link) => (
                        <Button
                            key={link.href}
                            variant="link"
                            size="sm"
                            href={link.href}
                        >
                            {link.name}
                        </Button>
                    ))}
                </div>

                <div className={styles.actionsButtons}>
                    <div className={styles.languageSelector}>
                        <button
                            type="button"
                            className={`${styles.languageButton} ${language === "ES" ? styles.languageActive : ""}`}
                            aria-pressed={language === "ES"}
                            onClick={() => handleLanguageChange("ES")}
                        >
                            ES
                        </button>

                        <button
                            type="button"
                            className={`${styles.languageButton} ${language === "EN" ? styles.languageActive : ""}`}
                            aria-pressed={language === "EN"}
                            onClick={() => handleLanguageChange("EN")}
                        >
                            EN
                        </button>
                    </div>

                    <Button
                        className={styles.loginButton}
                        variant="link"
                        size="md"
                        href="/login"
                    >
                        Ingresar
                    </Button>
                    <Button
                        className={styles.registerButton}
                        variant="primary"
                        size="md"
                        href="/register"
                    >
                        Crear cuenta
                    </Button>
                </div>

                <button
                    className={styles.menuButton}
                    type="button"
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={isMenuOpen}
                    aria-controls="responsive-menu"
                    onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                >
                    {isMenuOpen ? <Close /> : <Menu />}
                </button>
            </nav>

            <div
                id="responsive-menu"
                className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ""}`}
            >
                <div className={styles.mobileNavLinks}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={closeMenu}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                <div className={styles.mobileMenuActions}>
                    <div className={styles.languageSelector}>
                        <button
                            type="button"
                            className={`${styles.languageButton} ${language === "ES" ? styles.languageActive : ""}`}
                            aria-pressed={language === "ES"}
                            onClick={() => handleLanguageChange("ES")}
                        >
                            ES
                        </button>
                        <button
                            type="button"
                            className={`${styles.languageButton} ${language === "EN" ? styles.languageActive : ""}`}
                            aria-pressed={language === "EN"}
                            onClick={() => handleLanguageChange("EN")}
                        >
                            EN
                        </button>
                    </div>

                    <div className={styles.mobileAuthLinks} onClick={closeMenu}>
                        <Button
                            className={styles.loginButton}
                            variant="link"
                            size="md"
                            href="/login"
                        >
                            Ingresar
                        </Button>
                        <Button
                            className={styles.registerButton}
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
