"use client";
import { useQuery } from "@tanstack/react-query";
import { getParcels } from "@/lib/parcels/client";
import { CloudOff } from "@/styles/icons";
import EmptyState from "@/commons/states/EmptyState";
import StatCardSkeleton from "@/commons/skeletons/StatCardSkeleton";
import useSession from "@/hooks/useSession";

const DashboardStats = () => {
    const { user, isLoading: isSessionLoading } = useSession();
    const parcels = useQuery({
        queryKey: ["parcels"],
        queryFn: getParcels,
        enabled: Boolean(user),
        retry: false,
    });

    if (isSessionLoading || parcels.isLoading) {
        return (
            <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
                <StatCardSkeleton />
            </section>
        );
    }

    if (parcels.isError) {
        return (
            <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
                <EmptyState
                    eyebrow="Error de carga"
                    icon={
                        <CloudOff
                            color="var(--tc-gold)"
                            width={40}
                            height={40}
                        />
                    }
                    title="No pudimos cargar el resumen"
                    description="Revisá tu conexión e intentá nuevamente. Tus datos siguen guardados."
                    tone="warm"
                    actions={[
                        {
                            label: "Reintentar",
                            onClick: () => void parcels.refetch(),
                            variant: "outline",
                        },
                    ]}
                />
            </section>
        );
    }

    if (!parcels.isSuccess) return null;

    const terrainCount = parcels.data.totalCount;
    const evaluationCount = parcels.data.items.filter(
        (parcel) =>
            parcel.dominantSoilSymbol !== "N/D" &&
            parcel.dominantSoilName !== "No evaluado"
    ).length;

    const stats = [
        { label: "Terrenos", value: terrainCount },
        { label: "Evaluaciones", value: evaluationCount },
        { label: "Comparaciones", value: 0 },
        { label: "Áreas guardadas", value: 0 },
    ];

    return (
        <section
            aria-label="Resumen del panel"
            className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]"
        >
            <dl className="grid grid-cols-1 gap-[14px] mobile:grid-cols-2 laptop:grid-cols-4">
                {stats?.map((stat) => (
                    <div
                        key={stat.label}
                        className="relative min-h-[126px] overflow-hidden rounded-[28px] border border-line-strong bg-[linear-gradient(145deg,color-mix(in_srgb,var(--tc-text-strong)_7%,transparent)_0%,color-mix(in_srgb,var(--tc-deep)_38%,transparent)_100%)] px-[24px] py-[20px] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_18%,transparent),inset_0_-1px_0_color-mix(in_srgb,var(--tc-night)_45%,transparent)] backdrop-blur-[14px] transition-colors duration-200 hover:border-lime motion-reduce:transition-none"
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-full animate-glass-sweep bg-[linear-gradient(105deg,transparent_32%,color-mix(in_srgb,var(--tc-text-strong)_10%,transparent)_50%,transparent_68%)] motion-reduce:animate-none"
                        />
                        <dt className="relative z-[1] text-[15px] text-text-muted">
                            {stat.label}
                        </dt>
                        <dd className="relative z-[1] mt-[8px] text-[36px] leading-none font-semibold tracking-[-0.04em] text-text-strong">
                            {stat.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};

export default DashboardStats;
