"use client";
import { Check } from "@/styles/icons";

type CheckboxGroupProps = {
    legend: string;
    name: string;
    options: readonly string[];
    value: string[];
    onChange: (value: string[]) => void;
    hint?: string;
    className?: string;
};

const CheckboxGroup = ({
    legend,
    name,
    options,
    value,
    onChange,
    hint,
    className,
}: CheckboxGroupProps) => {
    const toggleOption = (option: string) => {
        onChange(
            value.includes(option)
                ? value.filter((item) => item !== option)
                : [...value, option]
        );
    };

    return (
        <fieldset
            className={[
                "min-w-0 rounded-[26px] border border-line-strong p-[clamp(20px,3vw,28px)]",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <legend className="sr-only">{legend}</legend>
            <h4
                aria-hidden="true"
                className="font-mono text-[12px] tracking-[0.18em] text-sage uppercase"
            >
                {legend}
            </h4>

            <div className="mt-[20px] grid gap-[12px] mobile:grid-cols-2">
                {options.map((option) => {
                    const checked = value.includes(option);

                    return (
                        <label
                            key={option}
                            className="flex min-h-[58px] cursor-pointer items-center gap-[14px] rounded-[16px] border border-line-strong px-[16px] py-[12px] text-[15px] font-medium text-text transition-[border-color,background-color] hover:border-soft has-[:focus-visible]:border-sage has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sage"
                        >
                            <input
                                type="checkbox"
                                name={name}
                                value={option}
                                checked={checked}
                                onChange={() => toggleOption(option)}
                                className="peer sr-only"
                            />
                            <span
                                aria-hidden="true"
                                className="grid size-[22px] shrink-0 place-items-center rounded-[6px] border-2 border-line-strong text-ink transition-colors peer-checked:border-lime peer-checked:bg-lime"
                            >
                                {checked && <Check width={15} height={15} />}
                            </span>
                            <span>{option}</span>
                        </label>
                    );
                })}
            </div>

            {hint && (
                <p className="mt-[18px] text-[12px] leading-[1.5] text-text-muted">
                    {hint}
                </p>
            )}
        </fieldset>
    );
};

export default CheckboxGroup;
