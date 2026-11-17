"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Clock({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0 -18M12 7v5l3 2" />
        </svg>
    );
}

export default Clock;
