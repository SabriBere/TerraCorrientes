"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Parcel({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M5 7l7-3 7 4-1 10-7 2-6-5zM9.5 12.5l2 2 3.5-4" />
        </svg>
    );
}

export default Parcel;
