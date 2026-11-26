type AvatarProps = {
    name: string;
    size?: number;
};

const palettes = [
    ["var(--tc-clay)", "var(--tc-avatar-ink)"],
    ["var(--tc-sage)", "var(--tc-ink)"],
    ["var(--tc-straw)", "var(--tc-avatar-ink)"],
    ["var(--tc-water)", "var(--tc-ink)"],
    ["var(--tc-earth)", "var(--tc-avatar-light)"],
    ["var(--tc-forest)", "var(--tc-avatar-light)"],
] as const;

export default function Avatar({ name, size = 40 }: AvatarProps) {
    const getInitials = (name: string) =>
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("") || "?";

    const getPalette = (name: string) => {
        const hash = Array.from(name).reduce(
            (total, character) => total + character.charCodeAt(0),
            0
        );

        return palettes[hash % palettes.length];
    };
    
    const [backgroundColor, color] = getPalette(name);

    return (
        <span
            aria-hidden="true"
            style={{ width: size, height: size, backgroundColor, color }}
            className="inline-grid shrink-0 place-items-center rounded-full border border-[var(--tc-avatar-border)] text-[12px] font-bold shadow-[inset_0_1px_0_var(--tc-avatar-inset)]"
        >
            {getInitials(name)}
        </span>
    );
}
