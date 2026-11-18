import Navbar from "@/commons/navbar/Navbar";
import Footer from "@/commons/footer/Footer";
import styles from "./landing.module.css";

export default function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={styles.landing}>
            <main className={styles.content}>
                <Navbar />
                {children}
            </main>
            <Footer />
        </div>
    );
}
