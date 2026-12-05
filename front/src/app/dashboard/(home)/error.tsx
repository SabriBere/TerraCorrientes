"use client";

import EmptyState from "@/commons/states/EmptyState";
import CloudOff from "@/styles/icons/CloudOff";

type DashboardHomeErrorProps = {
    reset: () => void;
};

export default function DashboardHomeError({ reset }: DashboardHomeErrorProps) {
    return (
        <div
            role="alert"
            className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
        >
            <EmptyState
                eyebrow="Error de carga"
                icon={
                    <CloudOff
                        color="var(--tc-gold)"
                        width={40}
                        height={40}
                    />
                }
                title="No pudimos cargar tus terrenos"
                description="Revisá tu conexión e intentá nuevamente. Tus terrenos siguen guardados."
                tone="warm"
                actions={[
                    {
                        label: "Reintentar",
                        onClick: reset,
                        variant: "outline",
                    },
                ]}
            />
        </div>
    );
}
