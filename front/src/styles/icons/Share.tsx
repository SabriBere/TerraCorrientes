"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Share({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M6 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M18 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M18 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
        </svg>
    );
}

export default Share;
