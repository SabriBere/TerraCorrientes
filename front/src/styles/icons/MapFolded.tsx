"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function MapFolded({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 7l5-2.5 6 2.5 5-2.5v12.5l-5 2.5-6-2.5-5 2.5zM9 4.5V17M15 7v12.5" />
        </svg>
    );
}

export default MapFolded;
