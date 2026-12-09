"use client";
import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import ParcelCardsSkeleton from "@/commons/skeletons/ParcelCardsSkeleton";
import { getParcelsByQuery } from "@/lib/parcels/client";
import type { PagedParcels } from "@/services/parcel.service";
import { CloudOff, MapFolded } from "@/styles/icons";
import ParcelCard from "@/commons/cards/ParcelCard";
import EmptyState from "@/commons/states/EmptyState";

type ParcelsListProps = {
    initialPage: PagedParcels;
    search: string;
};

const ParcelsList = ({ initialPage, search }: ParcelsListProps) => {
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const parcels = useInfiniteQuery({
        queryKey: ["parcels", { search, pageSize: initialPage.pageSize }],
        queryFn: ({ pageParam }) =>
            getParcelsByQuery({
                page: pageParam,
                pageSize: initialPage.pageSize,
                search,
            }),
        initialPageParam: 1,
        initialData: {
            pages: [initialPage],
            pageParams: [initialPage.page],
        },
        getNextPageParam: (lastPage) =>
            lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
        retry: false,
    });
    const parcelItems = parcels.data.pages.flatMap((page) => page.items);
    const {
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError,
    } = parcels;

    useEffect(() => {
        const target = loadMoreRef.current;
        if (!target || !hasNextPage || isFetchNextPageError) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !isFetchingNextPage) {
                    void fetchNextPage();
                }
            },
            { rootMargin: "300px 0px" }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError]);

    if (parcels.isFetching && !parcelItems.length) {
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

    if (!parcelItems.length) {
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
                            ? "Probá con otro nombre."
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
                {parcelItems.map((parcel) => (
                    <ParcelCard key={parcel.id} parcel={parcel} />
                ))}
            </div>

            {isFetchingNextPage && (
                <div className="mt-[16px]">
                    <ParcelCardsSkeleton />
                </div>
            )}

            {isFetchNextPageError && (
                <div className="mt-[16px]">
                    <EmptyState
                        eyebrow="Carga interrumpida"
                        icon={
                            <CloudOff
                                width={40}
                                height={40}
                                color="var(--tc-gold)"
                            />
                        }
                        title="No pudimos cargar más terrenos"
                        description="Los terrenos que ya cargaron siguen disponibles. Intentá nuevamente."
                        tone="warm"
                        actions={[
                            {
                                label: "Reintentar",
                                onClick: () => void fetchNextPage(),
                                variant: "outline",
                            },
                        ]}
                    />
                </div>
            )}

            <div ref={loadMoreRef} className="h-px w-full" aria-hidden="true" />
        </section>
    );
};

export default ParcelsList;
