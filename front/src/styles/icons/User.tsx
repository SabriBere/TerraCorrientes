"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function User({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M12 5.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0 -7M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
        </svg>
    );
}

export default User;
