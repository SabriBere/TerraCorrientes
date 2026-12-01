"use client";

import type { ColorProps } from "./Icons.types";

const OutOfCoverage = ({
    color = "currentColor",
    width = 24,
    height = 24,
    strokeWidth = 1.6,
}: ColorProps) => (
    <svg
        width={width}
        height={height}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M5 8l5-3 5 3 4-2v11l-4 2-5-3-5 3V8z" strokeDasharray="2 2" />
        <path d="M12 10v3M12 16h.01" />
    </svg>
);

export default OutOfCoverage;
