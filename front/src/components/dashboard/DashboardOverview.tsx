import type { ReactNode } from "react";
import { Target } from "@/styles/icons";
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
                eyebrow="Evaluaciones pendientes"
                icon={
                    <Target
                        color="var(--tc-sage)"
                        width={40}
                        height={40}
                        strokeWidth={1.5}
                    />
                }
                title="Hay terrenos sin evaluación"
                description="Podés evaluarlos con la ubicación y los datos que cargaste, para repetir la evaluación cuando lo necesites."
                className="laptop:col-start-2 laptop:row-start-1"
            />
        </section>
    );
};

export default DashboardOverview;
