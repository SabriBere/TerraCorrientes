"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "@/styles/icons";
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
            <section className="w-full px-[clamp(20px,4vw,52px)] py-[clamp(32px,5vw,54px)]">
                <div>
                    <p className="min-h-[18px] font-mono text-[12px] font-medium tracking-[0.24em] text-sage uppercase tablet:text-[12px]">
                        {currentDate
                            ? formatDashboardDate(currentDate)
                            : "\u00a0"}
                    </p>

                    <div className="mt-[16px] flex flex-col gap-[24px] tablet:flex-row tablet:items-center tablet:justify-between">
                        <h1 className="min-w-0 text-[clamp(30px,3.5vw,48px)] leading-[1.04] font-semibold tracking-[-0.045em] text-text-strong">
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

                        <Button
                            onClick={openCreateMyLandModal}
                            size="lg"
                            icon={
                                <span className="grid size-[30px] place-items-center rounded-[10px] bg-ink text-lime [&_svg]:size-[18px]">
                                    <Plus strokeWidth={2.2} />
                                </span>
                            }
                            className="min-h-[54px] w-full shrink-0 px-[20px] text-[15px] tablet:w-auto tablet:min-w-[210px]"
                        >
                            Nuevo terreno
                        </Button>
                    </div>

                    <p className="mt-[16px] text-[clamp(15px,1.3vw,17px)] text-text-muted">
                        {isLoading || parcels.isLoading
                            ? "Cargando resumen..."
                            : parcels.isError
                              ? "No pudimos cargar el resumen"
                              : `${terrainSummary} · ${evaluationSummary}`}
                    </p>
                </div>
            </section>
            <CreateMyLands />
        </>
    );
};

export default DashboardHero;
