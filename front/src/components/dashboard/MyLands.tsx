"use client";
import { useQuery } from "@tanstack/react-query";
import { getParcels } from "@/lib/parcels/client";
import TerrainListSkeleton from "@/commons/skeletons/TerrainListSkeleton";
import EmptyState from "@/commons/states/EmptyState";
import CloudOff from "@/styles/icons/CloudOff";
import MapFolded from "@/styles/icons/MapFolded";
import Parcel from "@/styles/icons/Parcel";
import useSession from "@/hooks/useSession";

import OverviewPanel from "./OverviewPanel";

type TerrainSummary = {
    id: string;
    name: string;
    details: string;
    pendingData?: number;
};

const MyLands = () => {
    const { user, isLoading: isSessionLoading } = useSession();
    const parcels = useQuery({
        queryKey: ["parcels"],
        queryFn: getParcels,
        enabled: Boolean(user),
        retry: false,
    });
    const terrains: TerrainSummary[] =
        parcels.data?.map((parcel) => ({
            id: parcel.id,
            name: parcel.name,
            details: `${parcel.areaHectares.toLocaleString("es-AR")} ha · ${parcel.dominantSoilName}`,
        })) ?? [];

    return (
        <>
            {isSessionLoading || parcels.isLoading ? (
                <TerrainListSkeleton />
            ) : parcels.isError ? (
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
                            onClick: () => void parcels.refetch(),
                            variant: "outline",
                        },
                    ]}
                    className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
                />
            ) : terrains.length ? (
                <OverviewPanel
                    title="Mis terrenos"
                    href="/dashboard/terrenos"
                    className="min-h-[236px] laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
                >
                    <ul className="divide-y divide-line">
                        {terrains.slice(0, 5).map((terrain, index) => (
                            <li
                                key={terrain.id}
                                className={`${index >= 3 ? "hidden desktop:flex" : "flex"} items-center gap-[12px] py-[11px] first:pt-0 last:pb-0`}
                            >
                                <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] border border-line bg-surface-sunken text-sage">
                                    <Parcel width={20} height={20} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <strong className="block truncate text-[14px] text-text-strong">
                                        {terrain.name}
                                    </strong>
                                    <small className="block truncate text-[12px] text-text-muted">
                                        {terrain.details}
                                    </small>
                                </span>
                                {!!terrain.pendingData && (
                                    <span className="shrink-0 rounded-full border border-user-line bg-user-bg px-[10px] py-[5px] text-[10px] font-semibold text-user-fg">
                                        {terrain.pendingData} datos pendientes
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </OverviewPanel>
            ) : (
                <EmptyState
                    eyebrow="Mis terrenos"
                    icon={
                        <MapFolded
                            color="var(--tc-gold)"
                            width={40}
                            height={40}
                            strokeWidth={1.5}
                        />
                    }
                    title="Todavía no registraste terrenos"
                    description="Marcá la ubicación en el mapa y cargá lo que sabés del terreno para empezar."
                    tone="amber"
                    actions={[
                        {
                            label: "Registrar terreno",
                            href: "/dashboard/terrenos/nuevo",
                            variant: "primary",
                        },
                    ]}
                    className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
                />
            )}
        </>
    );
};

export default MyLands;
