"use client";

import type {
    ChangeEventHandler,
    TextareaHTMLAttributes,
} from "react";

type TextAreaProps = Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "value" | "defaultValue" | "onChange"
> & {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    value: string;
    onChange: ChangeEventHandler<HTMLTextAreaElement>;
    containerClassName?: string;
};

const TextArea = ({
    id,
    label,
    hint,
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
            <label
                htmlFor={id}
                className="mb-2 block text-left text-base font-semibold text-text tablet:text-lg"
            >
                {required && (
                    <span className="mr-1 text-error" aria-hidden="true">
                        *
                    </span>
                )}
                {label}
            </label>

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
                    "block min-h-[96px] w-full resize-y rounded-[14px] border bg-[#0c100f] px-[14px] py-[13px]",
                    "text-[15px] leading-[1.5] text-[#eaece6] outline-none placeholder:text-[#6f7a70]",
                    "transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none",
                    invalid
                        ? "border-[#eb9a82] focus:shadow-[0_0_0_3px_#eb9a821f]"
                        : "border-[#3a463a] focus:border-[#c3d9a7] focus:shadow-[0_0_0_3px_#a8ca801f]",
                    "disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-50",
                    className,
                ]
                    .filter(Boolean)
                    .join(" ")}
            />

            {message && (
                <p
                    id={messageId}
                    className={`m-0 flex items-center gap-[6px] text-[12.5px] ${invalid ? "font-medium text-[#eb9a82]" : "text-[#7d887d]"}`}
                >
                    {invalid && (
                        <span
                            className="grid size-[14px] place-items-center rounded-full bg-[#eb9a82] text-[10px] font-bold text-[#1d1411]"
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
