import styles from "./footer.module.css";

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={styles.copy}>
                <span>© {new Date().getFullYear()} TerraCorrientes</span>
                <span>
                    Análisis territorial preliminar · Datos públicos del IGN
                </span>
            </div>
        </footer>
    );
};

export default Footer;
