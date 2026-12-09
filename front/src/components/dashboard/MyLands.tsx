"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getParcelsByQuery } from "@/lib/parcels/client";
import type { PagedParcels } from "@/services/parcel.service";
import EmptyState from "@/commons/states/EmptyState";
import TerrainListSkeleton from "@/commons/skeletons/TerrainListSkeleton";
import MapFolded from "@/styles/icons/MapFolded";
import Parcel from "@/styles/icons/Parcel";
import { useMyLandStore } from "@/store/MyLandSlice";

import OverviewPanel from "./OverviewPanel";

type TerrainSummary = {
    id: string;
    name: string;
    details: string;
    pendingData?: number;
};

type MyLandsProps = {
    initialPage: PagedParcels;
};

const MyLands = ({ initialPage }: MyLandsProps) => {
    const openCreateMyLandModal = useMyLandStore(
        (state) => state.openCreateMyLandModal
    );
    const parcels = useQuery({
        queryKey: ["parcels", { scope: "dashboard", pageSize: 5 }],
        queryFn: () => getParcelsByQuery({ page: 1, pageSize: 5 }),
        initialData: initialPage,
        retry: false,
    });
    const items = parcels.data?.items ?? initialPage?.items ?? [];
    const terrains: TerrainSummary[] = items.map((parcel) => ({
        id: parcel.id,
        name: parcel.name,
        details: `${parcel.areaHectares.toLocaleString("es-AR")} ha · ${parcel.dominantSoilName}`,
    }));

    if (parcels.isPending || (parcels.isFetching && !parcels.data)) {
        return (
            <div className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2">
                <TerrainListSkeleton />
            </div>
        );
    }

    return terrains.length ? (
        <OverviewPanel
            title="Mis terrenos"
            href="/parcels"
            className="min-h-[236px] laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
        >
            <ul className="divide-y divide-line">
                {terrains.slice(0, 5).map((terrain, index) => (
                    <li
                        key={terrain.id}
                        className={`${index >= 3 ? "hidden desktop:block" : "block"} py-[11px] first:pt-0 last:pb-0`}
                    >
                        <Link
                            href={`/parcels/${terrain.id}`}
                            className="group flex items-center gap-[12px] rounded-[12px] transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
                        >
                            <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] border border-line bg-surface-sunken text-sage transition-colors group-hover:border-sage">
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
                        </Link>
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
                    onClick: openCreateMyLandModal,
                    variant: "primary",
                },
            ]}
            className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
        />
    );
};

export default MyLands;
