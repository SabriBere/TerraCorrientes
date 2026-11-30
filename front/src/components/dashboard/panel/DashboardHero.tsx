"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Plus } from "@/styles/icons";
import Button from "@/commons/buttons/Button";
import useSession from "@/hooks/useSession";

type DashboardHeroProps = {
    terrainCount?: number;
    evaluationCount?: number;
};

const getGreeting = (hour: number) => {
    if (hour < 12) return "Buenos días";
    if (hour < 20) return "Buenas tardes";
    return "Buenas noches";
};

const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("es-AR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "America/Argentina/Buenos_Aires",
    })
        .format(date)
        .toLocaleUpperCase("es-AR");

const DashboardHero = ({
    terrainCount = 0,
    evaluationCount = 0,
}: DashboardHeroProps) => {
    const { user, isLoading } = useSession();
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
    const terrainSummary = `${terrainCount} ${terrainCount === 1 ? "terreno registrado" : "terrenos registrados"}`;
    const evaluationSummary =
        evaluationCount === 0
            ? "todavía sin evaluaciones"
            : `${evaluationCount} ${evaluationCount === 1 ? "evaluación" : "evaluaciones"}`;

    return (
        <section className="grid w-full gap-[28px] px-[clamp(20px,4vw,52px)] py-[clamp(32px,5vw,54px)] desktop:grid-cols-[minmax(0,1fr)_auto] desktop:items-end">
            <div className="min-w-0">
                <p className="min-h-[18px] font-mono text-[12px] font-medium tracking-[0.24em] text-sage uppercase tablet:text-[12px]">
                    {currentDate ? formatDate(currentDate) : "\u00a0"}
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
                    {terrainSummary} · {evaluationSummary}
                </p>
            </div>

            <div className="grid gap-[12px] mobile:grid-cols-2 tablet:flex tablet:flex-wrap desktop:justify-end">
                <Button
                    href="/dashboard/terrenos"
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
    );
};

export default DashboardHero;
