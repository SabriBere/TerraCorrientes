import React from "react";
import HeroTiles from "@/ilustrations/HeroBackground/HeroBackground";
import styles from "./hero.module.css";

const Hero = () => {
    return (
        <section className={styles.hero}>
            <HeroTiles />
            <div className={styles.content}>
                <h1>Bienvenido a TerraCorrientes</h1>
                <p>Este es el contenido principal de la página de inicio.</p>
            </div>
        </section>
    );
};

export default Hero;
