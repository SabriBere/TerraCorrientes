import styles from "./landing.module.css";

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.landing}>{children}</div>;
}