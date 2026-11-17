"use client"
import React from "react";
import { ColorProps } from "./Icons.types";

function Sidebar({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d="M4 5h16v14H4zM9 5v14" />
        </svg>
    );
}

export default Sidebar;
