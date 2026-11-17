"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Download({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
        </svg>
    );
}

export default Download;
