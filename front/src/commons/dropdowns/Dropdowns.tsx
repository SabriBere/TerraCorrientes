"use client";
import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "@/styles/icons";

export const corrientesDepartments = [
    "Bella Vista",
    "Berón de Astrada",
    "Capital",
    "Concepción",
    "Curuzú Cuatiá",
    "Empedrado",
    "Esquina",
    "General Alvear",
    "General Paz",
    "Goya",
    "Itatí",
    "Ituzaingó",
    "Lavalle",
    "Mburucuyá",
    "Mercedes",
    "Monte Caseros",
    "Paso de los Libres",
    "Saladas",
    "San Cosme",
    "San Luis del Palmar",
    "San Martín",
    "San Miguel",
    "San Roque",
    "Santo Tomé",
    "Sauce",
] as const;

type DropdownsProps = Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    "children"
> & {
    label: string;
    placeholder: string;
    error?: string;
    options?: readonly string[];
    containerClassName?: string;
};

const Dropdowns = ({
    id,
    label,
    placeholder,
    error,
    options = corrientesDepartments,
    required,
    value,
    containerClassName,
    className,
    ...selectProps
}: DropdownsProps) => {
    const errorId = id && error ? `${id}-error` : undefined;
    const hasValue = value !== undefined && value !== "";

    return (
        <div
            className={["w-full min-w-0", containerClassName]
                .filter(Boolean)
                .join(" ")}
        >
            <label
                htmlFor={id}
                className="mb-2 block text-left text-[14px] font-semibold text-text tablet:text-[16px]"
            >
                {required && (
                    <span className="mr-1 text-error" aria-hidden="true">
                        *
                    </span>
                )}
                {label}
            </label>

            <div
                className={[
                    "relative flex min-h-[58px] items-center rounded-[20px] border-2 bg-surface-sunken",
                    "transition-[border-color,box-shadow] duration-200",
                    error
                        ? "border-error focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-error)_16%,transparent)]"
                        : "border-line-strong hover:border-soft focus-within:border-sage focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-sage)_16%,transparent)]",
                ].join(" ")}
            >
                <select
                    {...selectProps}
                    id={id}
                    required={required}
                    value={value}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={errorId}
                    className={[
                        "min-h-[58px] w-full cursor-pointer appearance-none bg-transparent px-[20px] pr-[56px]",
                        "text-[16px] !outline-none focus:!outline-none focus-visible:!outline-none focus-visible:outline-offset-0",
                        hasValue ? "text-text-strong" : "text-soft",
                        className,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                >
                    <option value="" disabled>
                        {placeholder}
                    </option>
                    {options.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>

                <span
                    className="pointer-events-none absolute right-[20px] text-soft"
                    aria-hidden="true"
                >
                    <ChevronDown width={20} height={20} />
                </span>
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

export default Dropdowns;
