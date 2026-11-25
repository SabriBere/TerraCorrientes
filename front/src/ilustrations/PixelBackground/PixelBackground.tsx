"use client";

import { useEffect, useRef } from "react";

const CELL = 8;
const FRAME_DELAY = 110;
const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
];
const BLOBS = [
    { x: 0.15, y: 0.22, r: 0.36, c: "#5b9d76", s: 0.5, p: 0 },
    { x: 0.82, y: 0.18, r: 0.32, c: "#a8ca80", s: 0.4, p: 1 },
    { x: 0.55, y: 0.48, r: 0.3, c: "#d5b76c", s: 0.35, p: 2 },
    { x: 0.22, y: 0.72, r: 0.3, c: "#9fd0c8", s: 0.45, p: 3 },
    { x: 0.86, y: 0.74, r: 0.34, c: "#a97855", s: 0.3, p: 4 },
    { x: 0.5, y: 0.96, r: 0.3, c: "#5b9d76", s: 0.5, p: 5 },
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

        let time = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let isVisible = false;

        const draw = () => {
            const width = Math.max(1, Math.ceil(section.clientWidth));
            const height = Math.max(1, Math.ceil(section.clientHeight));
            const columns = Math.ceil(width / CELL);
            const rows = Math.ceil(height / CELL);

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            if (smallCanvas.width !== columns || smallCanvas.height !== rows) {
                smallCanvas.width = columns;
                smallCanvas.height = rows;
            }

            smallContext.fillStyle = "#0f1712";
            smallContext.fillRect(0, 0, columns, rows);

            for (const blob of BLOBS) {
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

                gradient.addColorStop(0, blob.c);
                gradient.addColorStop(1, "transparent");
                smallContext.fillStyle = gradient;
                smallContext.fillRect(0, 0, columns, rows);
            }

            const pixels = smallContext.getImageData(0, 0, columns, rows).data;

            context.fillStyle = "#0c100f";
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
                    const x = column * CELL;
                    const y = row * CELL;

                    if (modulation < 0.55) {
                        context.fillStyle = `rgb(${red} ${green} ${blue})`;
                        context.fillRect(x, y, CELL, CELL);
                        continue;
                    }

                    const threshold = (BAYER[row & 3][column & 3] + 0.5) / 16;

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
            }, FRAME_DELAY);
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
