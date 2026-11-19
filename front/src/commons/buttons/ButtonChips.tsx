"use client";

type ChipOption = {
    label: string;
    value: string;
};

type ButtonChipsProps = {
    options: ChipOption[];
    value: string;
    onChange: (value: string) => void;
    ariaLabel: string;
    className?: string;
};

const ButtonChips = (props: ButtonChipsProps) => {
    return (
        <div
            className={`inline-flex items-center rounded-full border border-line bg-night p-1 ${props.className ?? ""}`}
            role="group"
            aria-label={props.ariaLabel}
        >
            {props.options.map((option) => {
                const isActive = props.value === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        className={`min-w-[42px] rounded-full px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                            isActive
                                ? "bg-grass text-ink"
                                : "bg-transparent text-soft hover:bg-raised hover:text-text-strong"
                        }`}
                        aria-pressed={isActive}
                        onClick={() => props.onChange(option.value)}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
};

export default ButtonChips;
