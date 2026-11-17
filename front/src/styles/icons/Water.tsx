"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Water({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 3.5c3.5 4.5 6 7.6 6 10.5a6 6 0 0 1-12 0c0-2.9 2.5-6 6-10.5zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
        </svg>
    );
}

export default Water;
