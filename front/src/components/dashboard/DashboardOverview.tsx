import type { ReactNode } from "react";
import { Clock, Target } from "@/styles/icons";
import EmptyState from "@/commons/states/EmptyState";

type DashboardOverviewProps = {
    children: ReactNode;
};

const DashboardOverview = ({ children }: DashboardOverviewProps) => {
    return (
        <section
            aria-label="Actividad del panel"
            className="grid gap-[18px] px-[clamp(20px,4vw,52px)] pb-[clamp(40px,6vw,72px)] laptop:grid-cols-2"
        >
            {children}

            <EmptyState
                eyebrow="Evaluación de un terreno"
                icon={
                    <Target
                        color="var(--tc-sage)"
                        width={40}
                        height={40}
                        strokeWidth={1.5}
                    />
                }
                title="Este terreno todavía no tiene evaluación"
                description="Se genera con la ubicación y los datos que cargaste. Podés hacerla ahora y repetirla después."
                className="laptop:col-start-2 laptop:row-start-1"
            />

            <EmptyState
                eyebrow="Historial"
                icon={
                    <Clock
                        color="var(--tc-sage)"
                        width={40}
                        height={40}
                        strokeWidth={1.5}
                    />
                }
                title="Sin actividad todavía"
                description="Acá vas a ver los terrenos que registres y las evaluaciones que generes, ordenados por fecha."
                className="laptop:col-start-2 laptop:row-start-2"
            />
        </section>
    );
};

export default DashboardOverview;
