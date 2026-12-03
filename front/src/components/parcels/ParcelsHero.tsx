"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "@/styles/icons";
import { useMyLandStore } from "@/store/MyLandSlice";
import { formatDashboardDate } from "@/utils/dashboardDate";
import Button from "@/commons/buttons/Button";
import Input from "@/commons/inputs/Input";
import CreateMyLands from "@/commons/forms/CreateMyLands/CreateMyLands";

const ParcelsHero = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentSearch = searchParams.get("search") ?? "";
    const openCreateMyLandModal = useMyLandStore(
        (state) => state.openCreateMyLandModal
    );
    const [currentDate, setCurrentDate] = useState<Date | null>(null);
    const [search, setSearch] = useState(currentSearch);

    useEffect(() => setCurrentDate(new Date()), []);
    useEffect(() => setSearch(currentSearch), [currentSearch]);

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            const normalizedSearch = search.trim();
            if (normalizedSearch === currentSearch) return;

            const params = new URLSearchParams(searchParams.toString());
            if (normalizedSearch) params.set("search", normalizedSearch);
            else params.delete("search");
            params.delete("page");

            const query = params.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, {
                scroll: false,
            });
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [currentSearch, pathname, router, search, searchParams]);

    return (
        <>
            <section className="w-full px-[clamp(20px,4vw,52px)] py-[clamp(32px,5vw,54px)]">
                <div className="min-w-0">
                    <p className="min-h-[18px] font-mono text-[12px] font-medium tracking-[0.24em] text-sage uppercase tablet:text-[12px]">
                        {currentDate
                            ? formatDashboardDate(currentDate)
                            : "\u00a0"}
                    </p>
                    <h1 className="mt-[16px] text-[clamp(30px,3.5vw,48px)] leading-[1.04] font-semibold tracking-[-0.045em] text-text-strong">
                        Mis terrenos
                    </h1>
                </div>

                <div className="mt-[28px] grid gap-[20px] desktop:grid-cols-[minmax(0,1fr)_auto] desktop:items-center">
                    <Input
                        id="parcel-search"
                        type="search"
                        label=""
                        placeholder="Buscar por nombre, departamento o referencia"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        autoComplete="off"
                        containerClassName="max-w-none"
                    />

                    <Button
                        size="lg"
                        icon={
                            <span className="grid size-[30px] place-items-center rounded-[10px] bg-ink text-lime [&_svg]:size-[18px]">
                                <Plus strokeWidth={2.2} />
                            </span>
                        }
                        onClick={openCreateMyLandModal}
                        className="min-h-[58px] justify-self-start px-[20px] text-[15px] tablet:min-w-[210px] desktop:justify-self-end"
                    >
                        Nuevo terreno
                    </Button>
                </div>
            </section>

            <CreateMyLands />
        </>
    );
};

export default ParcelsHero;
