import Image from "next/image";

type QuestionsBackgroundProps = {
    className?: string;
};

export default function QuestionsBackground({
    className,
}: QuestionsBackgroundProps) {
    return (
        <div
            className={[
                "pointer-events-none absolute inset-0 z-[-1] overflow-hidden bg-canvas",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
            aria-hidden="true"
        >
            <Image
                className="object-fill"
                src="/illustrations/terracorrientes-suelo-capas.svg"
                alt=""
                fill
                sizes="100vw"
                unoptimized
            />
            <Image
                className="absolute inset-x-0 bottom-0 h-auto w-full max-mobile:bottom-[8px]"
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
