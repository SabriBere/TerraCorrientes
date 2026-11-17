"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Lock({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
    );
}

export default Lock;
