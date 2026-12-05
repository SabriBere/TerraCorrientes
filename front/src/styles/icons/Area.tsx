"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Area({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M5 6l6-2 8 4-2 11-9 1-4-7zM5 6h.01M11 4h.01M19 8h.01M17 19h.01M8 20h.01M4 13h.01" />
        </svg>
    );
}

export default Area;
