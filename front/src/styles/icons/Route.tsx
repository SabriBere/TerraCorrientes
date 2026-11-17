"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Route({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M6 20c0-5 12-3 12-9 0-3-3-5-6-5M6 20h.01M12 6h.01M6 17a3 3 0 1 0 0 6" />
        </svg>
    );
}

export default Route;
