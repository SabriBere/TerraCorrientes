import { ArrowRight } from "@/styles/icons";
import HeroTiles from "@/ilustrations/HeroBackground/HeroBackground";
import HeroMap from "@/ilustrations/HeroBackground/HeroMap";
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
                    <HeroMap />
                </div>

                <div className={styles.buttonsHero}>
                    <Button
                        className={styles.exploreButton}
                        variant="primary"
                        size="md"
                        href="/register"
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
                    <Button variant="secondary" size="md" href="/register">
                        Evaluar mi terreno
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
