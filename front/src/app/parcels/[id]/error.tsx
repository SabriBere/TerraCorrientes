"use client";

import EmptyState from "@/commons/states/EmptyState";
import { CloudOff } from "@/styles/icons";

type TerrainDetailErrorProps = {
    reset: () => void;
};

const TerrainDetailError = ({ reset }: TerrainDetailErrorProps) => (
    <main className="px-[clamp(20px,4vw,52px)] py-[clamp(24px,4vw,48px)]">
        <EmptyState
            eyebrow="Error de carga"
            icon={
                <CloudOff
                    width={40}
                    height={40}
                    color="var(--tc-gold)"
                />
            }
            title="No pudimos cargar el terreno"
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
    </main>
);

export default TerrainDetailError;