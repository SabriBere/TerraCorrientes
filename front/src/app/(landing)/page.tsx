import Hero from "@/commons/Hero";
import styles from "./page.module.css";

export default function Home() {
    return (
        <main className={styles.landingPage}>
            <Hero />
        </main>
    );
}
