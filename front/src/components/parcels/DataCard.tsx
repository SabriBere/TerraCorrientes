export type DataSource = "Aportado" | "INTA o IGN" | "Estimado";

type DataCardProps = {
    label: string;
    value?: string | number | null;
    source: DataSource;
    helper?: string;
    className?: string;
};

const cardClass =
    "flex flex-col gap-3 rounded-[20px] border border-line bg-[linear-gradient(135deg,color-mix(in_srgb,var(--tc-text-strong)_12%,transparent)_0%,color-mix(in_srgb,var(--tc-text-strong)_3%,transparent)_55%,color-mix(in_srgb,var(--tc-text-strong)_7%,transparent)_100%)] p-5 backdrop-blur-[20px] backdrop-saturate-[1.7]";

const sourceBadgeStyles: Record<DataSource, string> = {
    Aportado: "border-sprout/40 bg-sprout/10 text-sprout",
    "INTA o IGN": "border-lime/40 bg-lime/10 text-lime",
    Estimado: "border-gold/40 bg-gold/10 text-gold",
};

const DataCard = ({
    label,
    value,
    source,
    helper,
    className,
}: DataCardProps) => {
    const hasValue =
        value !== null && value !== undefined && String(value).trim() !== "";

    return (
        <article className={[cardClass, className].filter(Boolean).join(" ")}>
            <div className="flex items-start justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[1.2px] text-sprout">
                    {label}
                </p>
                <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.8px] ${sourceBadgeStyles[source]}`}
                >
                    {source}
                </span>
            </div>

            <p
                className={`text-2xl font-bold tabular-nums tracking-tight ${
                    hasValue ? "text-text-strong" : "text-text/60 text-lg font-medium"
                }`}
            >
                {hasValue ? value : "No informado"}
            </p>

            {helper ? <p className="text-xs text-text">{helper}</p> : null}
        </article>
    );
};

export default DataCard;