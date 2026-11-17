"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Send({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8-8-4z" />
        </svg>
    );
}

export default Send;
