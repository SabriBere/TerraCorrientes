"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function CloudOff({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 16a4 4 0 0 1 1-7.9A6 6 0 0 1 16.6 7 4.5 4.5 0 0 1 19 15.5M3 3l18 18" />
        </svg>
    );
}

export default CloudOff;
