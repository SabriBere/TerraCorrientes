"use client";

import type {
    ChangeEventHandler,
    ReactNode,
    TextareaHTMLAttributes,
} from "react";

type TextAreaProps = Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "value" | "defaultValue" | "onChange"
> & {
    id: string;
    label: string;
    hint?: string;
    labelEnd?: ReactNode;
    error?: string;
    value: string;
    onChange: ChangeEventHandler<HTMLTextAreaElement>;
    containerClassName?: string;
};

const TextArea = ({
    id,
    label,
    hint,
    labelEnd,
    error,
    required,
    maxLength,
    disabled,
    value,
    onChange,
    rows = 4,
    className = "",
    containerClassName = "",
    ...rest
}: TextAreaProps) => {
    const messageId = `${id}-message`;
    const invalid = Boolean(error);
    const message =
        error ??
        (hint || maxLength
            ? [hint, maxLength && `${value.length}/${maxLength}`]
                  .filter(Boolean)
                  .join(" · ")
            : null);

    return (
        <div
            className={`flex w-full min-w-0 flex-col gap-[8px] ${containerClassName}`}
        >
            <div className="mb-2 flex items-center justify-between gap-4">
                <label
                    htmlFor={id}
                    className="block text-left text-[14px] font-semibold text-text tablet:text-[16px]"
                >
                    {required && (
                        <span className="mr-1 text-error" aria-hidden="true">
                            *
                        </span>
                    )}
                    {label}
                </label>
                {labelEnd && (
                    <span className="shrink-0 text-[14px] font-normal text-soft">
                        {labelEnd}
                    </span>
                )}
            </div>

            <textarea
                {...rest}
                id={id}
                rows={rows}
                required={required}
                maxLength={maxLength}
                disabled={disabled}
                value={value}
                onChange={onChange}
                aria-invalid={invalid || undefined}
                aria-describedby={message ? messageId : undefined}
                className={[
                    "block min-h-[96px] w-full resize-y rounded-[20px] border-2 bg-surface-sunken px-[20px] py-[16px]",
                    "text-[16px] leading-[1.5] text-text-strong outline-none placeholder:text-soft",
                    "transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none",
                    invalid
                        ? "border-error focus:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-error)_16%,transparent)]"
                        : "border-line-strong hover:border-soft focus:border-sage focus:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-sage)_16%,transparent)]",
                    "disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-50",
                    className,
                ]
                    .filter(Boolean)
                    .join(" ")}
            />

            {message && (
                <p
                    id={messageId}
                    className={`m-0 flex items-center gap-[6px] text-[12.5px] ${invalid ? "font-medium text-error" : "text-soft"}`}
                >
                    {invalid && (
                        <span
                            className="grid size-[14px] place-items-center rounded-full bg-error text-[10px] font-bold text-ink"
                            aria-hidden="true"
                        >
                            !
                        </span>
                    )}
                    {message}
                </p>
            )}
        </div>
    );
};

export default TextArea;
