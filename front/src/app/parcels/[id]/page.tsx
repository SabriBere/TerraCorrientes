import type { Metadata } from "next";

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

export default function TerrainDetailPage() {
    return null;
}
