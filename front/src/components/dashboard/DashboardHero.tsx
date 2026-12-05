"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Plus } from "@/styles/icons";
import { formatDashboardDate, getGreeting } from "@/utils/dashboardDate";
import { getParcels } from "@/lib/parcels/client";
import Button from "@/commons/buttons/Button";
import CreateMyLands from "@/commons/forms/CreateMyLands/CreateMyLands";
import useSession from "@/hooks/useSession";
import { useMyLandStore } from "@/store/MyLandSlice";

const DashboardHero = () => {
    const { user, isLoading } = useSession();
    const openCreateMyLandModal = useMyLandStore(
        (state) => state.openCreateMyLandModal
    );

    const parcels = useQuery({
        queryKey: ["parcels"],
        queryFn: getParcels,
        enabled: Boolean(user),
        retry: false,
    });

    const [currentDate, setCurrentDate] = useState<Date | null>(null);

    useEffect(() => setCurrentDate(new Date()), []);

    const firstName = user?.fullName.trim().split(/\s+/)[0] || "Usuario";

    const greeting = currentDate
        ? getGreeting(
              Number(
                  new Intl.DateTimeFormat("en-US", {
                      hour: "2-digit",
                      hourCycle: "h23",
                      timeZone: "America/Argentina/Buenos_Aires",
                  }).format(currentDate)
              )
          )
        : "Hola";
    const terrainCount = parcels.data?.totalCount ?? 0;
    const evaluationCount =
        parcels.data?.items.filter(
            (parcel) =>
                parcel.dominantSoilSymbol !== "N/D" &&
                parcel.dominantSoilName !== "No evaluado"
        ).length ?? 0;
    const terrainSummary = `${terrainCount} ${terrainCount === 1 ? "terreno registrado" : "terrenos registrados"}`;

    const evaluationSummary =
        evaluationCount === 0
            ? "todavía sin evaluaciones"
            : `${evaluationCount} ${evaluationCount === 1 ? "evaluación" : "evaluaciones"}`;

    return (
        <>
            <section className="grid w-full gap-[28px] px-[clamp(20px,4vw,52px)] py-[clamp(32px,5vw,54px)] desktop:grid-cols-[minmax(0,1fr)_auto] desktop:items-end">
                <div className="min-w-0">
                    <p className="min-h-[18px] font-mono text-[12px] font-medium tracking-[0.24em] text-sage uppercase tablet:text-[12px]">
                        {currentDate
                            ? formatDashboardDate(currentDate)
                            : "\u00a0"}
                    </p>

                    <h1 className="mt-[16px] text-[clamp(30px,3.5vw,48px)] leading-[1.04] font-semibold tracking-[-0.045em] text-text-strong">
                        {greeting},{" "}
                        <span
                            className={
                                isLoading
                                    ? "inline-block h-[0.78em] w-[3.5em] animate-pulse rounded-[12px] bg-raised align-baseline motion-reduce:animate-none"
                                    : ""
                            }
                        >
                            {!isLoading && firstName}
                        </span>
                    </h1>

                    <p className="mt-[16px] text-[clamp(15px,1.3vw,17px)] text-text-muted">
                        {isLoading || parcels.isLoading
                            ? "Cargando resumen..."
                            : parcels.isError
                              ? "No pudimos cargar el resumen"
                              : `${terrainSummary} · ${evaluationSummary}`}
                    </p>
                </div>

                <div className="grid gap-[12px] mobile:grid-cols-2 tablet:flex tablet:flex-wrap desktop:justify-end">
                    <Button
                        onClick={openCreateMyLandModal}
                        size="lg"
                        icon={
                            <span className="grid size-[30px] place-items-center rounded-[10px] bg-ink text-lime [&_svg]:size-[18px]">
                                <Plus strokeWidth={2.2} />
                            </span>
                        }
                        className="col-span-full min-h-[54px] px-[20px] text-[15px] mobile:col-span-2 tablet:min-w-[210px]"
                    >
                        Nuevo terreno
                    </Button>

                    <Button
                        variant="glass"
                        size="lg"
                        disabled
                        title="Próximamente"
                        className="min-h-[54px] px-[20px] text-[15px] tablet:min-w-[185px]"
                    >
                        Comparar áreas
                    </Button>

                    <Button
                        href="/dashboard/explorar"
                        variant="glass"
                        size="lg"
                        icon={<ExternalLink strokeWidth={2} />}
                        className="min-h-[54px] px-[20px] text-[15px] tablet:min-w-[195px]"
                    >
                        Explorar mapa
                    </Button>
                </div>
            </section>
            <CreateMyLands />
        </>
    );
};

export default DashboardHero;
