"use client";

import EmptyState from "@/commons/states/EmptyState";
import { CloudOff } from "@/styles/icons";

type ParcelsErrorProps = {
    reset: () => void;
};

const ParcelsError = ({ reset }: ParcelsErrorProps) => (
    <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
        <EmptyState
            eyebrow="Error de carga"
            icon={
                <CloudOff
                    width={40}
                    height={40}
                    color="var(--tc-gold)"
                />
            }
            title="No pudimos cargar tus terrenos"
            description="Revisá tu conexión e intentá nuevamente. Tus datos siguen guardados."
            tone="warm"
            actions={[
                {
                    label: "Reintentar",
                    onClick: reset,
                    variant: "outline",
                },
            ]}
        />
    </section>
);

export default ParcelsError;
