"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Crop({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 21V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 13c3 0 5-2 5-5-3 0-5 2-5 5zM12 9c-2 0-3-1.5-3-3.5 2 0 3 1.5 3 3.5zM12 9c2 0 3-1.5 3-3.5-2 0-3 1.5-3 3.5z" />
        </svg>
    );
}

export default Crop;
