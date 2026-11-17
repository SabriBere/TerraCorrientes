import Navbar from "@/commons/Navbar";
import Footer from "@/commons/Footer";
import styles from "./landing.module.css";

export default function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={styles.landing}>
            <Navbar />
            <main className={styles.content}>{children}</main>
            <Footer />
        </div>
    );
}
