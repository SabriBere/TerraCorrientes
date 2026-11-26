import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";

type TerrainDetailProps = {
    params: Promise<{ id: string }>;
};

const terrainNameFromId = (id: string) =>
    decodeURIComponent(id)
        .split("-")
        .filter(Boolean)
        .map((word) => word[0]?.toUpperCase() + word.slice(1))
        .join(" ");

export async function generateMetadata({
    params,
}: TerrainDetailProps): Promise<Metadata> {
    const { id } = await params;
    return { title: `${terrainNameFromId(id)} · TerraCorrientes` };
}

export default async function TerrainDetailPage({ params }: TerrainDetailProps) {
    const { id } = await params;
    const terrainName = terrainNameFromId(id);

    return (
        <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)] pt-[clamp(20px,3vw,40px)] pb-[80px]">
            <PageHeader
                title={terrainName}
                subtitle="Detalle y datos registrados del terreno."
            />
        </main>
    );
}
