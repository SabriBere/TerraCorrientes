import React from "react";
import styles from "./hero.module.css";

const Hero = () => {
    return (
        <div className={styles.hero}>
            <h1>Bienvenido a TerraCorrientes</h1>
            <p>Este es el contenido principal de la página de inicio.</p>
        </div>
    );
};

export default Hero;
