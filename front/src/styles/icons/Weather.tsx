"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Weather({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M7 18a4 4 0 0 1-.6-8A5.5 5.5 0 0 1 17 9.5a4 4 0 0 1 0 8.5zM9 21l1-2M13 21l1-2" />
        </svg>
    );
}

export default Weather;
