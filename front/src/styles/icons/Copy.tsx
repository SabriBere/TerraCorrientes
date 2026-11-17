"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Copy({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M9 9h11v11H9zM5 15V4h11" />
        </svg>
    );
}

export default Copy;
