"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function MapOff({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 7l6-3 6 3 4-2v12l-4 2-6-3-6 3V7zM3 3l18 18" />
        </svg>
    );
}

export default MapOff;
