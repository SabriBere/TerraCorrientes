import React from "react";
import HeroTiles from "@/ilustrations/HeroBackground/HeroBackground";
import styles from "./hero.module.css";

const Hero = () => {
    return (
        <section className={styles.hero}>
            <HeroTiles />
            <div className={styles.content}>
                <h1 className={styles.title}>
                    Corrientes,
                    <br />
                    leída en <span className={styles.titleAccent}>capas.</span>
                </h1>

                <div className={styles.heroMaps}>
                    {/* Mapa de corrientes */}
                </div>

                {/* Modularizar botones */}
                <div className={styles.buttonsHero}>
                    <button>Explorar mapa</button>

                    <button>Evaluar mi terreno</button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
