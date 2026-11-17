"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Grass({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 20c1-4 2-7 4-9M9 20c0-5 1-9 3-12M14 20c0-4 1-7 3-9M19 20c0-3 0-5 1-7M3 20h18" />
        </svg>
    );
}

export default Grass;
