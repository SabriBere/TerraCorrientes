const WIDTH = 1440;
const HEIGHT = 900;

function wave(
    y: number,
    amplitude: number,
    frequency: number,
    phase: number,
    extension: number
) {
    let path = `M${-extension} ${(y + amplitude * Math.sin(phase)).toFixed(1)}`;
    for (let x = -extension + 40; x <= WIDTH + extension; x += 40) {
        path += ` L${x} ${(y + amplitude * Math.sin(x * frequency + phase) + amplitude * 0.35 * Math.sin(x * frequency * 2.3 + phase * 1.7)).toFixed(1)}`;
    }
    return path;
}

const CONTOURS = Array.from({ length: 22 }, (_, index) =>
    wave(
        70 + index * 38,
        14 + (index % 5) * 5,
        0.0032 + (index % 4) * 0.0006,
        index * 0.9,
        60
    )
);

const BANDS = [
    {
        y: 360,
        amplitude: 34,
        frequency: 0.0042,
        phase: 0.6,
        color: "#cfe6a8",
        start: 0.1,
        end: 0.03,
    },
    {
        y: 470,
        amplitude: 40,
        frequency: 0.0036,
        phase: 2.1,
        color: "#a8ca80",
        start: 0.11,
        end: 0.03,
    },
    {
        y: 580,
        amplitude: 30,
        frequency: 0.0048,
        phase: 4,
        color: "#7fae6a",
        start: 0.12,
        end: 0.04,
    },
    {
        y: 690,
        amplitude: 36,
        frequency: 0.0039,
        phase: 5.2,
        color: "#5b9d76",
        start: 0.12,
        end: 0.05,
    },
    {
        y: 800,
        amplitude: 26,
        frequency: 0.0044,
        phase: 1.3,
        color: "#2c4231",
        start: 0.5,
        end: 0.6,
    },
];

export function NotFoundBackground() {
    return (
        <svg
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <defs>
                {BANDS.map((band, index) => (
                    <linearGradient
                        key={index}
                        id={`nfBand${index}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor={band.color}
                            stopOpacity={band.start}
                        />
                        <stop
                            offset="100%"
                            stopColor={band.color}
                            stopOpacity={band.end}
                        />
                    </linearGradient>
                ))}
            </defs>
            <g className="animate-tc-drift motion-reduce:animate-none">
                {CONTOURS.map((path, index) => (
                    <path
                        key={index}
                        d={path}
                        fill="none"
                        stroke="#cfe6a8"
                        strokeOpacity={index % 4 === 0 ? 0.13 : 0.06}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
            </g>
            {BANDS.map((band, index) => {
                const crest = wave(
                    band.y,
                    band.amplitude,
                    band.frequency,
                    band.phase,
                    80
                );
                return (
                    <g
                        key={index}
                        className={`${index % 2 ? "animate-tc-breathe-slow" : "animate-tc-breathe"} motion-reduce:animate-none`}
                    >
                        <path
                            d={`${crest} L${WIDTH + 80} ${HEIGHT + 40} L-80 ${HEIGHT + 40} Z`}
                            fill={`url(#nfBand${index})`}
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
    );
}

export function NotFoundLogo() {
    return (
        <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="2" y="2" width="60" height="60" rx="16" fill="#a8ca80" />
            <path
                d="M12 22c8-6 14 6 22 0s12-6 18-2M12 33c8-6 14 6 22 0s12-6 18-2"
                fill="none"
                stroke="#142016"
                strokeWidth="4.5"
                strokeLinecap="round"
            />
            <path
                d="M12 44c8-6 14 6 22 0s12-6 18-2"
                fill="none"
                stroke="#142016"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity=".45"
            />
        </svg>
    );
}

export function NotFoundParcel() {
    return (
        <svg
            viewBox="40 60 350 280"
            className="h-auto max-h-[52vh] w-full max-w-[520px]"
            role="img"
            aria-label="Error 404"
        >
            <path
                d="M110 110 L250 92 L300 190 L262 300 L128 286 L86 190 Z"
                fill="#0c100f66"
                stroke="#e2c27a"
                strokeWidth="2"
                strokeDasharray="7 6"
            />
            <text
                x="194"
                y="228"
                fontSize="96"
                fontWeight="500"
                textAnchor="middle"
                fill="#c9a57a"
                className="font-mono"
            >
                404
            </text>
            <circle cx="300" cy="190" r="6" fill="#e2c27a" />
            <text
                x="314"
                y="194"
                fontSize="11"
                fill="#c9b48e"
                className="font-mono"
            >
                sin datos
            </text>
        </svg>
    );
}
