"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { getParcelsByQuery } from "@/lib/parcels/client";
import { CloudOff, MapFolded } from "@/styles/icons";
import ParcelCard from "@/commons/cards/ParcelCard";
import EmptyState from "@/commons/states/EmptyState";
import ParcelCardsSkeleton from "@/commons/skeletons/ParcelCardsSkeleton";
import useSession from "@/hooks/useSession";

const ParcelsList = () => {
    const search = useSearchParams().get("search")?.trim() ?? "";
    const { user, isLoading: isSessionLoading } = useSession();
    const parcels = useQuery({
        queryKey: ["parcels", { search }],
        queryFn: () => getParcelsByQuery({ search }),
        enabled: Boolean(user),
        retry: false,
    });

    if (isSessionLoading || parcels.isLoading) {
        return (
            <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
                <ParcelCardsSkeleton />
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
                            onClick: () => void parcels.refetch(),
                            variant: "outline",
                        },
                    ]}
                />
            </section>
        );
    }

    if (!parcels.data?.items.length) {
        return (
            <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
                <EmptyState
                    eyebrow="Mis terrenos"
                    icon={
                        <MapFolded
                            width={40}
                            height={40}
                            color="var(--tc-gold)"
                        />
                    }
                    title={
                        search
                            ? "No encontramos terrenos"
                            : "Todavía no registraste terrenos"
                    }
                    description={
                        search
                            ? "Probá con otro nombre, departamento o referencia."
                            : "Creá tu primer terreno para reunir sus datos y comenzar a evaluarlo."
                    }
                    tone="amber"
                />
            </section>
        );
    }

    return (
        <section
            aria-label="Listado de terrenos"
            className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]"
        >
            <div className="grid gap-[16px] tablet:grid-cols-2 desktop:grid-cols-3">
                {parcels.data.items.map((parcel) => (
                    <ParcelCard key={parcel.id} parcel={parcel} />
                ))}
            </div>
        </section>
    );
};

export default ParcelsList;
