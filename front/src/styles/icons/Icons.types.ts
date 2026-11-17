export interface ColorProps {
    /** Stroke color, e.g. "var(--tc-lime)" or "#c8f06a". Defaults to the current text color. */
    color?: string;
    width?: number | string;
    height?: number | string;
    /** Stroke width. Defaults to 1.6. */
    strokeWidth?: number;
}
