import AreaCardSkeleton from "@/commons/skeletons/AreaCardSkeleton";
import EvaluationListSkeleton from "@/commons/skeletons/EvaluationListSkeleton";
import StatCardSkeleton from "@/commons/skeletons/StatCardSkeleton";
import StepCardSkeleton from "@/commons/skeletons/StepCardSkeleton";
import TerrainListSkeleton from "@/commons/skeletons/TerrainListSkeleton";

export default function Dashboard() {
    return (
        <main className="min-h-full w-full bg-base px-[clamp(16px,4vw,56px)] py-[clamp(32px,5vw,64px)] text-text-strong">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[48px]">
                <header className="flex max-w-[720px] flex-col gap-[10px]">
                    <p className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-sage">
                        Commons / Skeletons
                    </p>
                    <h1 className="text-[clamp(32px,4vw,52px)] font-semibold leading-[1.05] tracking-[-0.04em]">
                        Estados de carga
                    </h1>
                    <p className="text-[16px] leading-[1.6] text-soft">
                        Vista de prueba de los skeletons reutilizables del panel,
                        la landing y las fichas de área.
                    </p>
                </header>

                <section
                    aria-labelledby="dashboard-skeleton-title"
                    className="flex flex-col gap-[20px]"
                >
                    <h2
                        id="dashboard-skeleton-title"
                        className="text-[22px] font-semibold tracking-[-0.02em]"
                    >
                        Dashboard
                    </h2>
                    <StatCardSkeleton />
                    <div className="grid grid-cols-1 items-start gap-[20px] min-[980px]:grid-cols-2">
                        <TerrainListSkeleton />
                        <EvaluationListSkeleton />
                    </div>
                </section>

                <section
                    aria-labelledby="card-skeleton-title"
                    className="flex flex-col gap-[20px]"
                >
                    <h2
                        id="card-skeleton-title"
                        className="text-[22px] font-semibold tracking-[-0.02em]"
                    >
                        Tarjetas individuales
                    </h2>
                    <div className="grid grid-cols-1 items-start gap-[20px] min-[760px]:grid-cols-2 min-[1180px]:grid-cols-3">
                        <StepCardSkeleton />
                        <AreaCardSkeleton />
                        <AreaCardSkeleton />
                    </div>
                </section>
            </div>
        </main>
    );
}
