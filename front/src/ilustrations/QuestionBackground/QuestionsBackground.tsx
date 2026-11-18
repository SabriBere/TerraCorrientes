import Image from "next/image";
import styles from "./questionsBackground.module.css";

type QuestionsBackgroundProps = {
    className?: string;
};

export default function QuestionsBackground({
    className,
}: QuestionsBackgroundProps) {
    return (
        <div className={`${styles.root} ${className ?? ""}`} aria-hidden="true">
            <Image
                className={styles.layers}
                src="/illustrations/terracorrientes-suelo-capas.svg"
                alt=""
                fill
                sizes="100vw"
                unoptimized
            />
            <Image
                className={styles.watermark}
                src="/illustrations/terracorrientes-marca-de-agua.svg"
                alt=""
                width={1440}
                height={200}
                sizes="100vw"
                unoptimized
            />
        </div>
    );
}
