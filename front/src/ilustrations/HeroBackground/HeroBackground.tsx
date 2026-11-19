"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

type HeroTilesProps = {
    className?: string;
};

type Tile = {
    x: number;
    y: number;
    color: string;
    opacity: number;
    delay: number;
    duration: number;
};

const TILE_SIZE = 40;
const TILE_GAP = 3;
const COLORS = [
    "#d5b76c",
    "#c9a57a",
    "#a8ca80",
    "#6f9a5a",
    "#e2d08a",
    "#b08a63",
    "#8fb874",
    "#5b9d76",
];

function seededRandom(seed: number) {
    let value = seed;

    return () => {
        value = (value * 16807) % 2147483647;
        return (value - 1) / 2147483646;
    };
}

function buildTiles(width: number, height: number): Tile[] {
    const random = seededRandom(185);
    const size = Math.max(width, height);
    const hotspots = [
        { x: width - 140, y: 80, radius: size * 0.4 },
        { x: 60, y: height - 40, radius: size * 0.33 },
    ];
    const tiles: Tile[] = [];

    for (let y = 0; y < height; y += TILE_SIZE) {
        for (let x = 0; x < width; x += TILE_SIZE) {
            const centerX = x + TILE_SIZE / 2;
            const centerY = y + TILE_SIZE / 2;
            const weight = Math.max(
                ...hotspots.map(
                    (hotspot) =>
                        1 -
                        Math.hypot(centerX - hotspot.x, centerY - hotspot.y) /
                            hotspot.radius
                )
            );
            const roll = random();
            const color = COLORS[Math.floor(random() * COLORS.length)];

            if (weight <= 0 || roll > weight * 0.9) continue;

            tiles.push({
                x,
                y,
                color,
                opacity: 0.25 + weight * 0.6,
                delay: -random() * 8,
                duration: 4 + random() * 6,
            });
        }
    }

    return tiles;
}

export default function HeroTiles({ className = "" }: HeroTilesProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [box, setBox] = useState({ width: 1440, height: 900 });

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;

        const observer = new ResizeObserver(([entry]) => {
            const width = Math.round(entry.contentRect.width);
            const height = Math.round(entry.contentRect.height);

            setBox((current) =>
                current.width === width && current.height === height
                    ? current
                    : { width, height }
            );
        });

        observer.observe(svg);
        return () => observer.disconnect();
    }, []);

    const tiles = useMemo(
        () => buildTiles(box.width, box.height),
        [box.width, box.height]
    );
    const id = useId().replace(/:/g, "");
    const bevelId = `${id}-bevel`;
    const gridId = `${id}-grid`;
    const glowAId = `${id}-glow-a`;
    const glowBId = `${id}-glow-b`;
    const vignetteId = `${id}-vignette`;

    return (
        <svg
            ref={svgRef}
            className={`pointer-events-none absolute inset-0 z-0 block size-full ${className}`}
            viewBox={`0 0 ${box.width} ${box.height}`}
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <linearGradient id={bevelId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
                    <stop offset="30%" stopColor="#ffffff" stopOpacity="0.04" />
                    <stop offset="55%" stopColor="#000000" stopOpacity="0" />
                    <stop
                        offset="100%"
                        stopColor="#000000"
                        stopOpacity="0.55"
                    />
                </linearGradient>

                <pattern
                    id={gridId}
                    width={TILE_SIZE}
                    height={TILE_SIZE}
                    patternUnits="userSpaceOnUse"
                >
                    <rect width={TILE_SIZE} height={TILE_GAP} fill="#050706" />
                    <rect width={TILE_GAP} height={TILE_SIZE} fill="#050706" />
                    <rect
                        x={TILE_GAP}
                        y={TILE_GAP}
                        width={TILE_SIZE - TILE_GAP}
                        height={TILE_SIZE - TILE_GAP}
                        fill={`url(#${bevelId})`}
                    />
                </pattern>

                <radialGradient id={glowAId} cx="0.88" cy="0.12" r="0.45">
                    <stop offset="0%" stopColor="#c4ec5c" />
                    <stop offset="45%" stopColor="#7fa834" stopOpacity="0.33" />
                    <stop offset="100%" stopColor="#7fa834" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={glowBId} cx="0.06" cy="0.96" r="0.4">
                    <stop offset="0%" stopColor="#a6d24a" />
                    <stop offset="45%" stopColor="#587924" stopOpacity="0.33" />
                    <stop offset="100%" stopColor="#587924" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={vignetteId} cx="0.4" cy="0.5" r="0.55">
                    <stop offset="0%" stopColor="#050706" />
                    <stop offset="45%" stopColor="#050706" stopOpacity="0.88" />
                    <stop offset="70%" stopColor="#050706" stopOpacity="0.44" />
                    <stop offset="100%" stopColor="#050706" stopOpacity="0" />
                </radialGradient>
            </defs>

            <rect width="100%" height="100%" fill="#050706" />

            <g className="origin-center animate-[hero-background-drift_22s_ease-in-out_infinite_alternate] opacity-40 [transform-box:fill-box] motion-reduce:animate-none">
                <rect width="100%" height="100%" fill={`url(#${glowAId})`} />
                <rect width="100%" height="100%" fill={`url(#${glowBId})`} />
            </g>

            <g>
                {tiles.map((tile) => (
                    <rect
                        key={`${tile.x}-${tile.y}`}
                        className="animate-[hero-tile-blink_ease-in-out_infinite] opacity-[var(--tile-opacity)] motion-reduce:animate-none"
                        x={tile.x}
                        y={tile.y}
                        width={TILE_SIZE}
                        height={TILE_SIZE}
                        fill={tile.color}
                        style={
                            {
                                "--tile-opacity": tile.opacity,
                                animationDelay: `${tile.delay}s`,
                                animationDuration: `${tile.duration}s`,
                            } as React.CSSProperties
                        }
                    />
                ))}
            </g>

            <rect width="100%" height="100%" fill={`url(#${gridId})`} />
            <rect width="100%" height="100%" fill={`url(#${vignetteId})`} />
        </svg>
    );
}
