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
            <Navbar />
            <main className={styles.content}>{children}</main>
            <Footer />
        </div>
    );
}
