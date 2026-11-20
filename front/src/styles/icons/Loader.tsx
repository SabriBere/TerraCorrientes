"use client"
import { ColorProps } from "./Icons.types";

function Loader({ color = "currentColor", width = 24, height = 24, strokeWidth = 1.6 }: ColorProps) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" fill="none" role="status" aria-label="Cargando">
            {/* Círculo de fondo */}
            <circle cx="12" cy="12" r="10" stroke={color} strokeOpacity={0.2} strokeWidth={strokeWidth} />

            {/* Arco que gira */}
            <path stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" d="M12 2a10 10 0 0 1 10 10">
                <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 12 12"
                    to="360 12 12"
                    dur="0.9s"
                    repeatCount="indefinite"
                />
            </path>
        </svg>
    );
}

export default Loader;