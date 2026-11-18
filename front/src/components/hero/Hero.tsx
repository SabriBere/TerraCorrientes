import { ArrowRight } from "@/styles/icons";
import HeroTiles from "@/ilustrations/HeroBackground/HeroBackground";
import Button from "@/commons/buttons/Button";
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

                <div className={styles.buttonsHero}>
                    <Button
                        className={styles.exploreButton}
                        variant="primary"
                        size="md"
                        icon={
                            <span
                                className={styles.exploreIcon}
                                aria-hidden="true"
                            >
                                <ArrowRight />
                            </span>
                        }
                    >
                        Explorar el mapa
                    </Button>
                    <Button variant="secondary" size="md">
                        Evaluar mi terreno
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
