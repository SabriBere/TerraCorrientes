import styles from "./footer.module.css";

const Footer = () => {
  return (
    <div className={styles.footer}>
      <span>Corrientes, leída en capas</span>
      <span>© {new Date().getFullYear()} TerraCorrientes</span>
    </div>
  )
}

export default Footer