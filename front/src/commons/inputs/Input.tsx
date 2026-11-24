"use client"
import { InputHTMLAttributes, useState } from 'react'
import { Eye, EyeOff, Lock, Mail } from '@/styles/icons';

type InputType = "email" | "password" | "text"

type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  type: InputType;
  label: string;
  required?: boolean;
  placeholder: string;
};

const Inputs = (props: InputProps) => {
  //hook de validación email, pass y input para colocar nombres
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const isPassword = props.type === "password"
  const icon = props.type === "email" ? <Mail /> : isPassword ? <Lock /> : null;

  return (
    <div className="w-full max-w-[620px] gap-2">
      <label
        htmlFor={props.id}
        className="mb-2 block text-base font-semibold text-text tablet:text-md text-left"
      >
        {props.required && (
          <span className="mr-1 text-error" aria-hidden="true">
            *
          </span>
        )}
        {props.label}
      </label>
      <div className={[
        "flex min-h-[72px] w-full items-center gap-4",
        "rounded-full border-2 border-line-strong",
        "bg-surface-sunken px-7",
        "transition-[border-color,box-shadow] duration-200",
        "hover:border-soft",
        "focus-within:border-sage",
        "focus-within:shadow-[0_0_0_6px_color-mix(in_srgb,var(--tc-sage)_16%,transparent)]",
      ].join(" ")}>

        <span>
          {icon && <span className="flex" aria-hidden="true">{icon}</span>}
        </span>
        <input
          type={isPassword && showPassword ? "text" : props.type}
          placeholder={props.placeholder}
          className={[
            "min-w-0 flex-1 appearance-none bg-transparent",
            "!border-0 !outline-none !ring-0",
            "text-lg text-text-strong placeholder:text-soft",
            "focus:border-0 focus:outline-none focus:ring-0",
            "focus-visible:border-0 focus-visible:outline-none focus-visible:ring-0",
          ].join(" ")}
        />
        {isPassword && (
          <button
            onClick={() => setShowPassword((prev) => !prev)}
            className={[
              "flex shrink-0 items-center justify-center",
              "text-text transition-colors hover:text-text-strong",
              "focus-visible:rounded-full",
              "[&_svg]:size-6",
            ].join(" ")}
          >
            {showPassword ? <Eye /> : <EyeOff />}
          </button>
        )}
      </div>
    </div>
  )
}

export default Inputs