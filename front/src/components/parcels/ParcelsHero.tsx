"use client";
import { useEffect, useState } from "react";
import { Plus } from "@/styles/icons";
import { useMyLandStore } from "@/store/MyLandSlice";
import { formatDashboardDate } from "@/utils/dashboardDate";
import Button from "@/commons/buttons/Button";
import CreateMyLands from "@/commons/forms/CreateMyLands/CreateMyLands";

const ParcelsHero = () => {
    const openCreateMyLandModal = useMyLandStore(
        (state) => state.openCreateMyLandModal
    );
    const [currentDate, setCurrentDate] = useState<Date | null>(null);

    useEffect(() => setCurrentDate(new Date()), []);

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
                        Mis terrenos
                    </h1>
                    <p className="mt-[16px] max-w-[880px] text-[clamp(15px,1.3vw,17px)] text-text-muted">
                        Cada terreno reúne lo que sabés del lugar. La evaluación
                        preliminar es un paso aparte.
                    </p>
                </div>

                <Button
                    size="lg"
                    icon={
                        <span className="grid size-[30px] place-items-center rounded-[10px] bg-ink text-lime [&_svg]:size-[18px]">
                            <Plus strokeWidth={2.2} />
                        </span>
                    }
                    onClick={openCreateMyLandModal}
                    className="min-h-[54px] justify-self-start px-[20px] text-[15px] tablet:min-w-[210px] desktop:justify-self-end"
                >
                    Nuevo terreno
                </Button>
            </section>

            <CreateMyLands />
        </>
    );
};

export default ParcelsHero;
