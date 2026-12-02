"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getParcels } from "@/lib/parcels/client";
import type { ParcelListItem } from "@/services/parcel.service";
import { CloudOff, MapFolded } from "@/styles/icons";
import EmptyState from "@/commons/states/EmptyState";
import Skeleton from "@/commons/skeletons/Skeleton";
import useSession from "@/hooks/useSession";

const hasAssessment = (parcel: ParcelListItem) =>
    parcel.dominantSoilSymbol !== "N/D" &&
    parcel.dominantSoilName !== "No evaluado";

const getPendingDataCount = (parcel: ParcelListItem) =>
    [
        !parcel.cadastralId,
        !Number.isFinite(parcel.latitude) || !Number.isFinite(parcel.longitude),
        !Number.isFinite(parcel.areaHectares) || parcel.areaHectares <= 0,
    ].filter(Boolean).length;

const formatCoordinate = (value: number) =>
    new Intl.NumberFormat("es-AR", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
    }).format(value);

const formatArea = (value: number) =>
    new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(value);

const ParcelCard = ({ parcel }: { parcel: ParcelListItem }) => {
    const pendingDataCount = getPendingDataCount(parcel);
    const evaluated = hasAssessment(parcel);

    return (
        <Link
            href={`/parcels/${parcel.id}`}
            className="group grid min-h-[300px] overflow-hidden rounded-[22px] border border-line-strong bg-surface no-underline transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-sage hover:shadow-[0_22px_48px_color-mix(in_srgb,var(--tc-night)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
            <div className="relative flex min-h-[170px] flex-col items-center justify-center gap-[8px] bg-[radial-gradient(circle_at_50%_0%,color-mix(in_srgb,var(--tc-sage)_10%,transparent),transparent_62%),var(--tc-deep)] px-[16px] py-[24px] text-center">
                <span className="absolute top-[14px] left-[14px] rounded-full border border-sage/55 bg-app/55 px-[11px] py-[6px] text-[11px] font-semibold text-text-strong backdrop-blur-sm">
                    Datos declarados
                </span>
                <span className="mt-[24px] font-mono text-[10px] tracking-[0.16em] text-text-muted uppercase">
                    Ubicación registrada
                </span>
                <strong className="text-[14px] font-semibold text-text-muted">
                    {formatCoordinate(parcel.latitude)},{" "}
                    {formatCoordinate(parcel.longitude)}
                </strong>
            </div>

            <div className="flex min-h-[130px] flex-col px-[18px] py-[16px]">
                <h2 className="truncate text-[18px] font-semibold tracking-[-0.025em] text-text-strong">
                    {parcel.name}
                </h2>
                <p className="mt-[5px] truncate text-[13px] text-text-muted">
                    {formatArea(parcel.areaHectares)} ha ·{" "}
                    {parcel.dominantSoilName}
                </p>

                <div className="mt-auto flex flex-wrap gap-[6px] pt-[12px]">
                    <span
                        className={`rounded-full border px-[10px] py-[5px] text-[11px] font-semibold ${
                            pendingDataCount
                                ? "border-earth text-straw"
                                : "border-sage/55 text-sprout"
                        }`}
                    >
                        {pendingDataCount
                            ? `${pendingDataCount} ${pendingDataCount === 1 ? "dato pendiente" : "datos pendientes"}`
                            : "Datos completos"}
                    </span>
                    <span className="rounded-full border border-line-strong px-[10px] py-[5px] text-[11px] font-semibold text-text-muted">
                        {evaluated ? "Evaluado" : "Sin evaluar"}
                    </span>
                </div>
            </div>
        </Link>
    );
};

const ParcelCardsSkeleton = () => (
    <div
        className="grid gap-[16px] mobile:grid-cols-2 desktop:grid-cols-3"
        role="status"
        aria-label="Cargando terrenos"
    >
        {[0, 1, 2].map((item) => (
            <div
                key={item}
                className="min-h-[300px] overflow-hidden rounded-[22px] border border-line-strong bg-surface"
            >
                <div className="grid min-h-[170px] place-items-center bg-deep px-[18px]">
                    <Skeleton width="55%" height={22} radius={8} />
                </div>
                <div className="flex flex-col gap-[8px] px-[18px] py-[16px]">
                    <Skeleton width="45%" height={24} radius={8} />
                    <Skeleton width="65%" height={18} radius={8} />
                    <div className="mt-[8px] flex gap-[8px]">
                        <Skeleton width={130} height={32} radius="999px" />
                        <Skeleton width={100} height={32} radius="999px" />
                    </div>
                </div>
            </div>
        ))}
    </div>
);

const PacelsList = () => {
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

    if (!parcels.data?.length) {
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
                    title="Todavía no registraste terrenos"
                    description="Creá tu primer terreno para reunir sus datos y comenzar a evaluarlo."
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
            <div className="grid gap-[16px] mobile:grid-cols-2 desktop:grid-cols-3">
                {parcels.data.map((parcel) => (
                    <ParcelCard key={parcel.id} parcel={parcel} />
                ))}
            </div>
        </section>
    );
};

export default PacelsList;
