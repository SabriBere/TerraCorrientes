import Hero from "@/components/hero/Hero";
import Input from "@/commons/inputs/Input";
import styles from "./page.module.css";

export default function Home() {
    return (
        <main className={styles.landingPage}>
            <Hero />
            <Input
                id="name"
                type="text"
                label="Nombre del terreno"
                placeholder="Campo El Ceibo"
                required
            />

            <Input
                id="email"
                type="email"
                label="Email"
                placeholder="vos@correo.com"
                required
            />

            <Input
                id="password"
                type="password"
                label="Contraseña"
                placeholder="Ingresá tu contraseña"
                required
            />
        </main>
    );
}
