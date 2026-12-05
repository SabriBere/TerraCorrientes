"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Steps({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 18h4v-4h4v-4h4V6h4" />
        </svg>
    );
}

export default Steps;
