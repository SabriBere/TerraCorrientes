"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Refresh({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" />
        </svg>
    );
}

export default Refresh;
