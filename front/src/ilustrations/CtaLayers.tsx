import { useId } from "react";

// Las 3 capas de suelo de la tarjeta de cierre (mismo trazado que el diseño)
const layers = [
    {
        d: "M0 300 C 260 280 480 170 760 130 S 1080 60 1200 40",
        from: ["var(--tc-grass)", 0.14],
        to: ["var(--tc-grass)", 0.5],
        anim: "animate-card-layer-slow",
    },
    {
        d: "M0 340 C 300 320 540 230 820 200 S 1100 140 1200 125",
        from: ["var(--tc-sage)", 0.26],
        to: ["var(--tc-forest)", 0.66],
        anim: "animate-card-layer-middle",
    },
    {
        d: "M0 375 C 320 360 600 290 880 270 S 1120 230 1200 220",
        from: ["var(--tc-raised)", 0.72],
        to: ["var(--tc-deep)", 0.9],
        anim: "animate-card-layer-fast",
    },
] as const;

const CtaLayers = ({ className = "" }: { className?: string }) => {
    const id = useId().replace(/:/g, "");

    return (
        <svg
            className={`pointer-events-none absolute inset-0 size-full ${className}`}
            viewBox="0 0 1200 400"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <defs>
                {layers.map((lay, i) => (
                    <linearGradient
                        key={`g${i}`}
                        id={`${id}-g${i}`}
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                    >
                        <stop
                            offset="0%"
                            stopColor={lay.from[0]}
                            stopOpacity={lay.from[1]}
                        />
                        <stop
                            offset="100%"
                            stopColor={lay.to[0]}
                            stopOpacity={lay.to[1]}
                        />
                    </linearGradient>
                ))}
                {layers.map((lay, i) => (
                    <clipPath key={`c${i}`} id={`${id}-c${i}`}>
                        <path d={`${lay.d} V400 H0Z`} />
                    </clipPath>
                ))}

                {/* Relieve de vidrio: brillo especular sobre cada capa */}
                <filter
                    id={`${id}-spec`}
                    x="-5%"
                    y="-20%"
                    width="110%"
                    height="140%"
                >
                    <feGaussianBlur
                        in="SourceAlpha"
                        stdDeviation="5"
                        result="b"
                    />
                    <feSpecularLighting
                        in="b"
                        surfaceScale="5"
                        specularConstant="1"
                        specularExponent="24"
                        lightingColor="var(--tc-text-strong)"
                        result="s"
                    >
                        <feDistantLight azimuth="240" elevation="40" />
                    </feSpecularLighting>
                    <feComposite
                        in="s"
                        in2="SourceAlpha"
                        operator="in"
                        result="sc"
                    />
                    <feComposite
                        in="SourceGraphic"
                        in2="sc"
                        operator="arithmetic"
                        k1="0"
                        k2="1"
                        k3="0.4"
                        k4="0"
                    />
                </filter>
                <filter
                    id={`${id}-blur6`}
                    x="-10%"
                    y="-50%"
                    width="120%"
                    height="200%"
                >
                    <feGaussianBlur stdDeviation="6" />
                </filter>
                <filter
                    id={`${id}-blur2`}
                    x="-10%"
                    y="-50%"
                    width="120%"
                    height="200%"
                >
                    <feGaussianBlur stdDeviation="2.5" />
                </filter>
            </defs>

            {layers.map((lay, i) => (
                <g key={i} className={`${lay.anim} motion-reduce:animate-none`}>
                    <path
                        d={`${lay.d} V400 H0Z`}
                        fill={`url(#${id}-g${i})`}
                        filter={`url(#${id}-spec)`}
                    />
                    <g clipPath={`url(#${id}-c${i})`}>
                        <path
                            d={lay.d}
                            transform="translate(0 14)"
                            fill="none"
                            stroke="var(--tc-text-strong)"
                            strokeOpacity={0.16 - i * 0.03}
                            strokeWidth={34}
                            filter={`url(#${id}-blur6)`}
                        />
                    </g>
                    <path
                        d={lay.d}
                        fill="none"
                        stroke="var(--tc-text-strong)"
                        strokeOpacity={0.32 - i * 0.07}
                        strokeWidth={5}
                        filter={`url(#${id}-blur2)`}
                    />
                    <path
                        d={lay.d}
                        fill="none"
                        stroke="var(--tc-text-strong)"
                        strokeOpacity={0.6 - i * 0.13}
                        strokeWidth={1.2}
                        vectorEffect="non-scaling-stroke"
                    />
                </g>
            ))}
        </svg>
    );
};

export default CtaLayers;
