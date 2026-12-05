"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Forest({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5" />
        </svg>
    );
}

export default Forest;
