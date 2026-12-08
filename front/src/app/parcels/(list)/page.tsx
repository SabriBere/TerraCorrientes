import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE_NAME } from "@/lib/auth/constants";
import { getParcels, type PagedParcels } from "@/services/parcel.service";
import ParcelsList from "@/components/parcels/ParcelsList";

export const metadata: Metadata = { title: "Mis terrenos · TerraCorrientes" };

const PAGE_SIZE = 9;

type ParcelsPageProps = {
    searchParams: Promise<{ search?: string | string[] }>;
};

const requestFirstPage = (accessToken: string, search: string) => {
    const query = new URLSearchParams({
        page: "1",
        pageSize: String(PAGE_SIZE),
    });
    if (search) query.set("search", search);

    return getParcels(accessToken, query.toString());
};

// La sesión se renueva en proxy.ts: acá solo se lee el access token vigente.
const getInitialParcels = async (search: string): Promise<PagedParcels> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;

    if (!accessToken) throw new Error("No hay una sesión activa.");

    const result = await requestFirstPage(accessToken, search);
    if ("error" in result) throw new Error(result.error);

    return result.data;
};

export default async function ParcelsPage({ searchParams }: ParcelsPageProps) {
    const params = await searchParams;
    const rawSearch = Array.isArray(params.search)
        ? params.search[0]
        : params.search;
    const search = rawSearch?.trim() ?? "";
    const initialPage = await getInitialParcels(search);

    return (
        <ParcelsList key={search} initialPage={initialPage} search={search} />
    );
}
