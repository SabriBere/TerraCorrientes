import styles from "./heroMap.module.css";

type HeroMapProps = {
    layer?: { label: string; progress: number };
    area?: {
        id: string;
        department: string;
        hectares: number;
        water: number;
        color: string;
    };
};

const featuredPath =
    "M354.6 282.6L355.7 284.8L352.2 290.6L353.1 292.8L353.6 289.1L356.4 289.7L362.8 280.9L357.9 283.3L354.2 282.0L352.9 278.4L362.6 276.2L366.4 283.0L367.0 278.7L372.5 274.5L373.1 278.7L368.6 282.2L374.9 285.4L374.5 288.9L370.2 292.9L371.0 296.3L373.6 298.1L382.6 297.5L379.7 292.4L381.1 287.4L388.6 291.8L385.6 296.0L393.5 293.6L396.0 297.8L396.8 307.7L403.5 308.7L403.8 311.3L399.0 315.6L397.3 323.9L392.7 326.9L390.3 324.2L390.7 309.2L384.7 309.2L382.6 300.6L379.9 305.8L375.8 302.8L374.1 304.2L374.0 310.5L370.7 307.1L368.8 297.6L364.2 303.1L361.9 297.6L356.9 301.8L366.0 310.4L362.0 315.3L342.5 298.3L349.3 306.9L361.4 315.7L354.1 320.6L360.8 323.9L358.3 331.3L353.7 334.5L352.2 324.6L352.4 326.8L349.3 327.8L346.0 325.9L341.3 329.7L337.6 328.6L336.3 326.0L339.9 323.6L340.1 321.4L337.2 324.7L334.5 325.0L334.6 322.8L339.9 314.3L337.2 315.7L331.9 326.6L327.2 329.7L323.4 321.8L323.7 307.4L330.6 302.7L329.3 299.0L331.4 295.4L348.5 286.5L349.3 287.7L346.0 290.4L347.8 292.1L354.6 282.6ZM337.7 319.8L339.8 317.9L337.6 318.2L337.7 319.8Z";
const featuredCenter = { x: 360.3, y: 304.7 };

const defaultArea = {
    id: "IGN-COR-185",
    department: "Mercedes",
    hectares: 73445,
    water: 0.2,
    color: "#5b9d76",
};

const formatNumber = (value: number, decimals = 0) =>
    value.toLocaleString("es-AR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

export default function HeroMap({
    layer = { label: "Agua permanente", progress: 33 },
    area = defaultArea,
}: HeroMapProps) {
    return (
        <div className={styles.stage}>
            <div className={styles.core}>
                <div className={styles.halo} aria-hidden="true" />
                <div className={styles.ringTrack} aria-hidden="true" />
                <div className={styles.ring} aria-hidden="true" />

                <div className={styles.map}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/hero/corrientes-map.svg"
                        alt="Mapa de Corrientes con las 200 áreas de cobertura del suelo del IGN"
                        width={680}
                        height={680}
                        className={styles.mapImage}
                    />
                    <svg
                        className={styles.featured}
                        viewBox="0 0 680 680"
                        aria-hidden="true"
                    >
                        <path
                            className={styles.featuredOutline}
                            d={featuredPath}
                            pathLength={1}
                        />
                        <circle
                            className={styles.pulse}
                            cx={featuredCenter.x}
                            cy={featuredCenter.y}
                            r={18}
                        />
                    </svg>
                </div>
            </div>

            <div className={styles.stack}>
                <div className={`${styles.glass} ${styles.layerCard}`}>
                    <span className={styles.mono}>Capa activa</span>
                    <strong className={styles.layerTitle}>{layer.label}</strong>
                    <span className={styles.bar}>
                        <i style={{ width: `${layer.progress}%` }} />
                    </span>
                </div>

                <div className={`${styles.glass} ${styles.areaCard}`}>
                    <span className={styles.areaTop}>
                        <span className={styles.mono}>{area.id}</span>
                        <span className={styles.mono}>Ficha →</span>
                    </span>
                    <strong className={styles.areaTitle}>
                        {area.department}
                    </strong>
                    <span className={styles.areaMeta}>
                        <i
                            style={{ background: area.color }}
                            aria-hidden="true"
                        />
                        {formatNumber(area.hectares)} ha · Agua{" "}
                        {formatNumber(area.water, 1)} %
                    </span>
                </div>
            </div>
        </div>
    );
}
