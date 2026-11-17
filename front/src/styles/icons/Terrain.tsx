"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Terrain({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M3 19l6-9 4 5 3-4 5 8z" />
        </svg>
    );
}

export default Terrain;
