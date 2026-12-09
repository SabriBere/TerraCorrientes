import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ACCESS_TOKEN_COOKIE_NAME } from "@/lib/auth/constants";
import { getParcelById, type ParcelDetail } from "@/services/parcel.service";
import TerrainDetailTabs from "@/components/parcels/TerrainDetailTabs";
import TerrainDetailActions from "@/components/parcels/TerrainDetailActions";

type TerrainDetailProps = {
    params: Promise<{ id: string }>;
};

const eyebrowClass =
    "font-mono text-[10px] uppercase tracking-[1.2px] text-sprout";

const loadParcel = cache(async (id: string): Promise<ParcelDetail> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;

    if (!accessToken) throw new Error("No hay una sesión activa.");

    const result = await getParcelById(accessToken, id);

    if ("error" in result) {
        if (result.status === 404) notFound();
        throw new Error(result.error);
    }

    return result.data;
});

export async function generateMetadata({
    params,
}: TerrainDetailProps): Promise<Metadata> {
    const { id } = await params;
    const parcel = await loadParcel(id);
    return { title: `${parcel.name} · TerraCorrientes` };
}

export default async function TerrainDetailPage({
    params,
}: TerrainDetailProps) {
    const { id } = await params;
    const parcel = await loadParcel(id);

    const formattedDate = new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(new Date(parcel.createdAt));

    return (
        <main className="px-[clamp(20px,4vw,52px)] py-[clamp(24px,4vw,48px)]">
            <div className="mb-6">
                <Link
                    href="/parcels"
                    className={`${eyebrowClass} inline-flex items-center gap-2 transition-colors hover:text-lime`}
                >
                    ← Volver a mis terrenos
                </Link>
            </div>

            <header className="mb-8 flex flex-col gap-4 tablet:flex-row tablet:items-start tablet:justify-between">
                <div className="flex flex-col gap-2">
                    <span className={eyebrowClass}>Detalle del terreno</span>
                    <h1 className="text-3xl font-bold tracking-tight text-text-strong">
                        {parcel.name}
                    </h1>
                    <p className="text-sm text-text">
                        {parcel.department ? `${parcel.department} · ` : ""}
                        {parcel.areaHectares} ha · Registrado el {formattedDate}
                        {parcel.cadastralId
                            ? ` · Partida catastral: ${parcel.cadastralId}`
                            : ""}
                    </p>
                </div>

                <TerrainDetailActions parcel={parcel} />
            </header>

            <TerrainDetailTabs parcel={parcel} />
        </main>
    );
}