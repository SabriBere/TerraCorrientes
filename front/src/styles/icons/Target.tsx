"use client";

import type { ColorProps } from "./Icons.types";

const Target = ({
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
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
);

export default Target;
