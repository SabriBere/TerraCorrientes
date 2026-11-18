"use client";
import { useState } from "react";
import { Close, Menu } from "@/styles/icons";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";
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
                        <Link key={link.href} href={link.href}>
                            {link.name}
                        </Link>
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

                    <Link className={styles.loginButton} href="/login">
                        Ingresar
                    </Link>
                    <Link className={styles.registerButton} href="/register">
                        Crear cuenta
                    </Link>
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

                    <div className={styles.mobileAuthLinks}>
                        <Link
                            className={styles.loginButton}
                            href="/login"
                            onClick={closeMenu}
                        >
                            Ingresar
                        </Link>
                        <Link
                            className={styles.registerButton}
                            href="/register"
                            onClick={closeMenu}
                        >
                            Crear cuenta
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
