"use client";

import type { ChangeEvent, InputHTMLAttributes } from "react";

type InputNumberProps = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "onChange"
> & {
    label: string;
    suffix?: string;
    optional?: boolean;
    error?: string;
    onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
    containerClassName?: string;
};

const InputNumber = ({
    id,
    label,
    suffix,
    optional = false,
    required = false,
    error,
    onChange,
    containerClassName,
    className,
    min = 1,
    step = "any",
    ...inputProps
}: InputNumberProps) => {
    const errorId = id && error ? `${id}-error` : undefined;

    return (
        <div
            className={["w-full min-w-0", containerClassName]
                .filter(Boolean)
                .join(" ")}
        >
            <div className="mb-2 flex items-center justify-between gap-4">
                <label
                    htmlFor={id}
                    className="text-[14px] font-semibold text-text tablet:text-[16px]"
                >
                    {required && (
                        <span className="mr-1 text-error" aria-hidden="true">
                            *
                        </span>
                    )}
                    {label}
                </label>
                {optional && (
                    <span className="text-[14px] font-normal text-soft">
                        Opcional
                    </span>
                )}
            </div>

            <div
                className={[
                    "flex h-[62px] items-center rounded-[20px] border-2 bg-surface-sunken px-[20px]",
                    "transition-[border-color,box-shadow] duration-200",
                    error
                        ? "border-error focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-error)_16%,transparent)]"
                        : "border-line-strong hover:border-soft focus-within:border-sage focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-sage)_16%,transparent)]",
                ].join(" ")}
            >
                <input
                    {...inputProps}
                    id={id}
                    type="number"
                    required={required}
                    min={min}
                    step={step}
                    inputMode="decimal"
                    onChange={onChange}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={errorId}
                    className={[
                        "h-full min-w-0 flex-1 appearance-none bg-transparent text-[16px] text-text-strong outline-none placeholder:text-soft",
                        "focus:!outline-none focus-visible:!outline-none",
                        "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                        className,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                />
                {suffix && (
                    <span className="ml-[12px] shrink-0 text-[15px] text-soft">
                        {suffix}
                    </span>
                )}
            </div>

            {error && (
                <p
                    id={errorId}
                    role="alert"
                    className="mt-[8px] text-[14px] leading-[1.4] font-medium text-error"
                >
                    {error}
                </p>
            )}
        </div>
    );
};

export default InputNumber;
