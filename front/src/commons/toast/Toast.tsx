"use client";

import { toast as sonner } from "sonner";
import type { ReactNode } from "react";
import { Check, Warning, Info, Close } from "@/styles/icons";

type Kind = "success" | "error" | "info";

type ToastOptions = {
    title: string;
    message?: string;
    action?: { label: string; onClick: () => void };
};

const kinds: Record<Kind, { icon: ReactNode; box: string; iconBox: string; text: string; bar: string; duration: number }> = {
    success: {
        icon: <Check width={18} height={18} />,
        box: "bg-surface shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_20%,transparent),inset_3px_0_0_var(--tc-sage),0_20px_44px_color-mix(in_srgb,var(--tc-night)_70%,transparent)]",
        iconBox: "bg-[color-mix(in_srgb,var(--tc-sage)_16%,transparent)] text-sage",
        text: "text-sage",
        bar: "bg-sage",
        duration: 5000,
    },
    error: {
        icon: <Warning width={18} height={18} />,
        box: "bg-[color-mix(in_srgb,var(--tc-error)_10%,var(--tc-surface))] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_20%,transparent),inset_3px_0_0_var(--tc-error),0_20px_44px_color-mix(in_srgb,var(--tc-night)_70%,transparent)]",
        iconBox: "bg-[color-mix(in_srgb,var(--tc-error)_16%,transparent)] text-error",
        text: "text-error",
        bar: "bg-error",
        duration: Infinity, // queda hasta cerrarlo
    },
    info: {
        icon: <Info width={18} height={18} />,
        box: "bg-[color-mix(in_srgb,var(--tc-water)_10%,var(--tc-surface))] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_20%,transparent),inset_3px_0_0_var(--tc-water),0_20px_44px_color-mix(in_srgb,var(--tc-night)_70%,transparent)]",
        iconBox: "bg-[color-mix(in_srgb,var(--tc-water)_16%,transparent)] text-water",
        text: "text-water",
        bar: "bg-water",
        duration: 6000,
    },
};

function ToastCard({ id, kind, title, message, action }: ToastOptions & { id: string | number; kind: Kind }) {
    const typeToast = kinds[kind];
    const timed = Number.isFinite(typeToast.duration);

    return (
        <div
            role={kind === "error" ? "alert" : "status"}
            className={[
                "group relative grid w-full max-w-[420px] grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-[12px]",
                "overflow-hidden rounded-[18px] border border-line py-[14px] pr-[12px] pb-[16px] pl-[14px] text-text-strong",
                "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--tc-text-strong)_9%,transparent)_0%,color-mix(in_srgb,var(--tc-text-strong)_2%,transparent)_60%,color-mix(in_srgb,var(--tc-text-strong)_5%,transparent)_100%)] backdrop-blur-[18px] backdrop-saturate-[1.6]",
                typeToast.box,
            ].join(" ")}
        >
            <span className={`grid size-[34px] place-items-center rounded-[11px] ${typeToast.iconBox}`}>{typeToast.icon}</span>

            <div className="flex min-w-0 flex-col gap-[4px] pt-[1px]">
                <strong className="text-[15px] font-semibold tracking-[-0.01em] text-text-strong">{title}</strong>
                {message && <p className="m-0 text-[13px] leading-[1.5] text-text">{message}</p>}
                {action && (
                    <button
                        type="button"
                        onClick={() => {
                            action.onClick();
                            sonner.dismiss(id);
                        }}
                        className={`mt-[6px] self-start text-[13px] font-semibold hover:underline ${typeToast.text}`}
                    >
                        {action.label}
                    </button>
                )}
            </div>

            <button
                type="button"
                onClick={() => sonner.dismiss(id)}
                aria-label="Cerrar notificación"
                className="grid size-[28px] place-items-center rounded-[9px] text-soft hover:bg-raised hover:text-text-strong"
            >
                <Close width={16} height={16} />
            </button>

            {timed && (
                <span
                    aria-hidden="true"
                    style={{ animationDuration: `${typeToast.duration}ms` }}
                    className={`absolute bottom-0 left-0 h-[3px] w-full origin-left animate-toast-bar group-hover:[animation-play-state:paused] motion-reduce:hidden ${typeToast.bar}`}
                />
            )}
        </div>
    );
}

const show = (kind: Kind) => (opts: ToastOptions) =>
    sonner.custom((id) => <ToastCard id={id} kind={kind} {...opts} />, { duration: kinds[kind].duration });

export const toast = {
    success: show("success"),
    error: show("error"),
    info: show("info"),
};
