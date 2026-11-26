type WavesLoaderProps = {
    size?: number;
    mode?: "draw" | "pulse";
    background?: boolean;
    className?: string;
};

const waves = [
    "M5 12C12 6 18 18 25 12S38 6 45 12",
    "M5 22C12 16 18 28 25 22S38 16 45 22",
    "M5 32C12 26 18 38 25 32S38 26 45 32",
];

export default function WavesLoader({
    size = 44,
    mode = "draw",
    background = true,
    className = "",
}: WavesLoaderProps) {
    return (
        <span
            className={[
                "inline-grid shrink-0 place-items-center text-sage",
                background ? "rounded-[14px] bg-raised" : "",
                mode === "pulse" ? "animate-sk-pulse" : "",
                "motion-reduce:animate-none",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            <svg
                width={size}
                height={size}
                viewBox="0 0 50 44"
                fill="none"
            >
                {waves.map((path, index) => (
                    <path
                        key={path}
                        d={path}
                        pathLength="1"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        className={
                            mode === "draw"
                                ? "[stroke-dasharray:1] [stroke-dashoffset:1] animate-[hero-map-draw_1.8s_ease-in-out_infinite_alternate] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]"
                                : ""
                        }
                        style={{ animationDelay: `${index * 140}ms` }}
                    />
                ))}
            </svg>
        </span>
    );
}
