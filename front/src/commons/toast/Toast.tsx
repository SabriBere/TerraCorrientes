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
        box: "bg-[#121a14] shadow-[inset_0_1px_0_#ffffff33,inset_3px_0_0_#a8ca80,0_20px_44px_#000000b3]",
        iconBox: "bg-[#a8ca8029] text-[#a8ca80]",
        text: "text-[#a8ca80]",
        bar: "bg-[#a8ca80]",
        duration: 5000,
    },
    error: {
        icon: <Warning width={18} height={18} />,
        box: "bg-[#1d1411] shadow-[inset_0_1px_0_#ffffff33,inset_3px_0_0_#eb9a82,0_20px_44px_#000000b3]",
        iconBox: "bg-[#eb9a8229] text-[#eb9a82]",
        text: "text-[#eb9a82]",
        bar: "bg-[#eb9a82]",
        duration: Infinity, // queda hasta cerrarlo
    },
    info: {
        icon: <Info width={18} height={18} />,
        box: "bg-[#111a19] shadow-[inset_0_1px_0_#ffffff33,inset_3px_0_0_#9fd0c8,0_20px_44px_#000000b3]",
        iconBox: "bg-[#9fd0c829] text-[#9fd0c8]",
        text: "text-[#9fd0c8]",
        bar: "bg-[#9fd0c8]",
        duration: 6000,
    },
};

function ToastCard({ id, kind, title, message, action }: ToastOptions & { id: string | number; kind: Kind }) {
    const k = kinds[kind];
    const timed = Number.isFinite(k.duration);

    return (
        <div
            role={kind === "error" ? "alert" : "status"}
            className={[
                "group relative grid w-full max-w-[420px] grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-[12px]",
                "overflow-hidden rounded-[18px] border border-white/13 py-[14px] pr-[12px] pb-[16px] pl-[14px] text-[#eaece6]",
                "bg-[linear-gradient(135deg,#ffffff17_0%,#ffffff05_60%,#ffffff0d_100%)] backdrop-blur-[18px] backdrop-saturate-[1.6]",
                k.box,
            ].join(" ")}
        >
            <span className={`grid size-[34px] place-items-center rounded-[11px] ${k.iconBox}`}>{k.icon}</span>

            <div className="flex min-w-0 flex-col gap-[4px] pt-[1px]">
                <strong className="text-[15px] font-semibold tracking-[-0.01em] text-[#f2f0e9]">{title}</strong>
                {message && <p className="m-0 text-[13px] leading-[1.5] text-[#c3cbbf]">{message}</p>}
                {action && (
                    <button
                        type="button"
                        onClick={() => {
                            action.onClick();
                            sonner.dismiss(id);
                        }}
                        className={`mt-[6px] self-start text-[13px] font-semibold hover:underline ${k.text}`}
                    >
                        {action.label}
                    </button>
                )}
            </div>

            <button
                type="button"
                onClick={() => sonner.dismiss(id)}
                aria-label="Cerrar notificación"
                className="grid size-[28px] place-items-center rounded-[9px] text-[#9aa49b] hover:bg-white/8 hover:text-white"
            >
                <Close width={16} height={16} />
            </button>

            {timed && (
                <span
                    aria-hidden="true"
                    style={{ animationDuration: `${k.duration}ms` }}
                    className={`absolute bottom-0 left-0 h-[3px] w-full origin-left animate-toast-bar group-hover:[animation-play-state:paused] motion-reduce:hidden ${k.bar}`}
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