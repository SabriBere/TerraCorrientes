const W = 1440;
const H = 900;
const CELL = 24;
const PALETTE = [
    "#c8f06a",
    "#a8ca80",
    "#5b9d76",
    "#2c4231",
    "#d5b76c",
    "#c9a57a",
    "#a97855",
    "#cfe6a8",
    "#9fd0c8",
];

function rng(seed: number) {
    let state = seed;

    return () => {
        state = (state * 16807) % 2147483647;
        return (state - 1) / 2147483646;
    };
}

function buildTiles() {
    const random = rng(7);
    const tiles: {
        x: number;
        y: number;
        fill: string;
        opacity: number;
        hole: boolean;
        twinkle: boolean;
        delay: number;
    }[] = [];

    for (let x = 0; x < W; x += CELL) {
        for (let y = 0; y < H; y += CELL) {
            const density =
                (x / W) * 1.25 -
                0.5 +
                (1 - y / H) * 0.18 +
                0.1 * Math.sin(y * 0.012) +
                0.08 * Math.sin(x * 0.02 + y * 0.007) +
                (random() - 0.5) * 0.18;

            if (density < 0.08) continue;

            const alpha = Math.min(1, (density - 0.08) * 2.2);
            if (random() > 0.6 + alpha * 0.33) continue;

            tiles.push({
                x,
                y,
                fill: PALETTE[Math.floor(random() * PALETTE.length)],
                opacity: +(
                    (0.18 + 0.55 * alpha) *
                    (0.5 + random() * 0.5)
                ).toFixed(2),
                hole: random() < 0.35,
                twinkle: random() < 0.08,
                delay: +(random() * 4).toFixed(2),
            });
        }
    }

    return tiles;
}

function wave(y: number, amplitude: number, frequency: number, phase: number) {
    let path = `M-60 ${(y + amplitude * Math.sin(phase)).toFixed(1)}`;

    for (let x = -20; x <= W + 60; x += 40) {
        const offset =
            y +
            amplitude * Math.sin(x * frequency + phase) +
            amplitude * 0.35 * Math.sin(x * frequency * 2.3 + phase * 1.7);
        path += ` L${x} ${offset.toFixed(1)}`;
    }

    return path;
}

const TILES = buildTiles();
const CONTOURS = Array.from({ length: 22 }, (_, index) =>
    wave(
        40 + index * 40,
        14 + (index % 5) * 5,
        0.0032 + (index % 4) * 0.0006,
        index * 0.9
    )
);
const BANDS = [
    {
        y: 40,
        amplitude: 26,
        frequency: 0.0042,
        phase: 0.6,
        color: "#cfe6a8",
        opacity: 0.1,
    },
    {
        y: 90,
        amplitude: 30,
        frequency: 0.0036,
        phase: 2.1,
        color: "#a8ca80",
        opacity: 0.12,
    },
    {
        y: 140,
        amplitude: 22,
        frequency: 0.0048,
        phase: 4,
        color: "#7fae6a",
        opacity: 0.14,
    },
    {
        y: 190,
        amplitude: 26,
        frequency: 0.0039,
        phase: 5.2,
        color: "#5b9d76",
        opacity: 0.16,
    },
    {
        y: 240,
        amplitude: 18,
        frequency: 0.0044,
        phase: 1.3,
        color: "#2c4231",
        opacity: 0.7,
    },
];

export function TerraCorrientesLogo() {
    return (
        <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="2" y="2" width="60" height="60" rx="16" fill="#a8ca80" />
            <path
                d="M12 22c8-6 14 6 22 0s12-6 18-2M12 33c8-6 14 6 22 0s12-6 18-2"
                fill="none"
                stroke="#142016"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <path
                d="M12 44c8-6 14 6 22 0s12-6 18-2"
                fill="none"
                stroke="#142016"
                strokeWidth="5"
                strokeLinecap="round"
                opacity=".45"
            />
        </svg>
    );
}

export default function ComingSoon() {
    return (
        <>
            <svg
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full animate-tc-drift motion-reduce:animate-none"
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                {CONTOURS.map((path, index) => (
                    <path
                        key={index}
                        d={path}
                        fill="none"
                        stroke="#cfe6a8"
                        strokeOpacity={index % 4 === 0 ? 0.1 : 0.045}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
            </svg>

            <svg
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full [mask-image:linear-gradient(180deg,transparent_62%,#000_100%)] sm:[mask-image:linear-gradient(100deg,transparent_30%,#000_72%)]"
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="xMaxYMid slice"
                aria-hidden="true"
            >
                {TILES.map((tile, index) => (
                    <g
                        key={index}
                        opacity={tile.opacity}
                        className={
                            tile.twinkle
                                ? "animate-tc-twinkle motion-reduce:animate-none"
                                : undefined
                        }
                        style={
                            tile.twinkle
                                ? { animationDelay: `${tile.delay}s` }
                                : undefined
                        }
                    >
                        <rect
                            x={tile.x + 3}
                            y={tile.y + 3}
                            width={CELL - 6}
                            height={CELL - 6}
                            fill={tile.fill}
                        />
                        {tile.hole && (
                            <rect
                                x={tile.x + 8}
                                y={tile.y + 8}
                                width={CELL - 16}
                                height={CELL - 16}
                                fill="#0c100f"
                            />
                        )}
                    </g>
                ))}
            </svg>

            <svg
                className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[32%] w-full"
                viewBox={`0 0 ${W} 300`}
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <defs>
                    {BANDS.map((band, index) => (
                        <linearGradient
                            key={index}
                            id={`tcBand${index}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={band.color}
                                stopOpacity={band.opacity}
                            />
                            <stop
                                offset="100%"
                                stopColor={band.color}
                                stopOpacity={band.opacity * 0.3}
                            />
                        </linearGradient>
                    ))}
                </defs>
                {BANDS.map((band, index) => {
                    const crest = wave(
                        band.y,
                        band.amplitude,
                        band.frequency,
                        band.phase
                    );

                    return (
                        <g
                            key={index}
                            className={`${index % 2 ? "animate-tc-breathe-slow" : "animate-tc-breathe"} motion-reduce:animate-none`}
                        >
                            <path
                                d={`${crest} L${W + 60} 340 L-60 340 Z`}
                                fill={`url(#tcBand${index})`}
                            />
                            <path
                                d={crest}
                                fill="none"
                                stroke="#e4f4ca"
                                strokeOpacity="0.22"
                                strokeWidth="1"
                                vectorEffect="non-scaling-stroke"
                            />
                        </g>
                    );
                })}
            </svg>

            <div
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_80%_at_30%_45%,transparent_40%,#00000073_100%)]"
                aria-hidden="true"
            />
        </>
    );
}
