"use client";

import { useEffect, useRef } from "react";

const cell = 8;
const frameDelay = 110;
const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
];
const blobs = [
    { x: 0.15, y: 0.22, r: 0.36, color: "--tc-forest", s: 0.5, p: 0 },
    { x: 0.82, y: 0.18, r: 0.32, color: "--tc-sage", s: 0.4, p: 1 },
    { x: 0.55, y: 0.48, r: 0.3, color: "--tc-straw", s: 0.35, p: 2 },
    { x: 0.22, y: 0.72, r: 0.3, color: "--tc-water", s: 0.45, p: 3 },
    { x: 0.86, y: 0.74, r: 0.34, color: "--tc-earth", s: 0.3, p: 4 },
    { x: 0.5, y: 0.96, r: 0.3, color: "--tc-forest", s: 0.5, p: 5 },
];

const PixelBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        const context = canvas.getContext("2d");
        const section = canvas.parentElement;

        if (!context || !section) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const smallCanvas = document.createElement("canvas");
        const smallContext = smallCanvas.getContext("2d", {
            willReadFrequently: true,
        });

        if (!smallContext) return;

        const rootStyles = getComputedStyle(document.documentElement);
        const getColor = (token: string) =>
            rootStyles.getPropertyValue(token).trim();
        const canvasColor = getColor("--tc-base");
        const pixelBaseColor = getColor("--tc-pixel-base");
        const resolvedBlobs = blobs.map((blob) => ({
            ...blob,
            color: getColor(blob.color),
        }));

        let time = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let isVisible = false;

        const draw = () => {
            const width = Math.max(1, Math.ceil(section.clientWidth));
            const height = Math.max(1, Math.ceil(section.clientHeight));
            const columns = Math.ceil(width / cell);
            const rows = Math.ceil(height / cell);

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            if (smallCanvas.width !== columns || smallCanvas.height !== rows) {
                smallCanvas.width = columns;
                smallCanvas.height = rows;
            }

            smallContext.fillStyle = pixelBaseColor;
            smallContext.fillRect(0, 0, columns, rows);

            for (const blob of resolvedBlobs) {
                const x =
                    (blob.x + Math.sin(time * blob.s + blob.p) * 0.07) *
                    columns;
                const y =
                    (blob.y + Math.cos(time * blob.s * 0.8 + blob.p) * 0.05) *
                    rows;
                const radius = blob.r * Math.max(columns, rows);
                const gradient = smallContext.createRadialGradient(
                    x,
                    y,
                    0,
                    x,
                    y,
                    radius
                );

                gradient.addColorStop(0, blob.color);
                gradient.addColorStop(1, "transparent");
                smallContext.fillStyle = gradient;
                smallContext.fillRect(0, 0, columns, rows);
            }

            const pixels = smallContext.getImageData(0, 0, columns, rows).data;

            context.fillStyle = canvasColor;
            context.fillRect(0, 0, width, height);

            for (let row = 0; row < rows; row += 1) {
                for (let column = 0; column < columns; column += 1) {
                    const offset = (row * columns + column) * 4;
                    const red = pixels[offset];
                    const green = pixels[offset + 1];
                    const blue = pixels[offset + 2];
                    const luminance =
                        (0.3 * red + 0.59 * green + 0.11 * blue) / 255;
                    const modulation =
                        Math.sin(column * 0.045 + row * 0.03 + time * 0.6) *
                            0.5 +
                        0.5 +
                        Math.sin(column * 0.11 - row * 0.07 - time * 0.4) *
                            0.25;
                    const x = column * cell;
                    const y = row * cell;

                    if (modulation < 0.55) {
                        context.fillStyle = `rgb(${red} ${green} ${blue})`;
                        context.fillRect(x, y, cell, cell);
                        continue;
                    }

                    const threshold = (bayer[row & 3][column & 3] + 0.5) / 16;

                    if (luminance * 1.6 > threshold) {
                        context.fillStyle = `rgb(${Math.min(255, red + 45)} ${Math.min(255, green + 45)} ${Math.min(255, blue + 30)})`;
                        context.fillRect(x + 1, y + 1, 6, 6);
                    } else if (luminance > 0.08) {
                        context.fillStyle = `rgb(${red} ${green} ${blue})`;
                        context.fillRect(x + 3, y + 3, 2, 2);
                    }
                }
            }

            time += 0.12;
        };

        const schedule = () => {
            if (!isVisible || reducedMotion) return;

            timer = setTimeout(() => {
                draw();
                schedule();
            }, frameDelay);
        };

        const visibilityObserver = new IntersectionObserver(([entry]) => {
            const wasVisible = isVisible;
            isVisible = entry.isIntersecting;

            if (isVisible && !wasVisible) {
                draw();
                schedule();
            } else if (!isVisible && timer) {
                clearTimeout(timer);
                timer = undefined;
            }
        });
        const resizeObserver = new ResizeObserver(() => {
            if (isVisible || reducedMotion) draw();
        });

        visibilityObserver.observe(section);
        resizeObserver.observe(section);

        if (reducedMotion) draw();

        return () => {
            if (timer) clearTimeout(timer);
            visibilityObserver.disconnect();
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 -z-20 size-full [image-rendering:pixelated]"
            aria-hidden="true"
        />
    );
};

export default PixelBackground;
