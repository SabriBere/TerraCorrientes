import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE_NAME } from "@/lib/auth/constants";
import { getParcels, type PagedParcels } from "@/services/parcel.service";
import MyLands from "@/components/dashboard/MyLands";

export const metadata: Metadata = { title: "Panel · TerraCorrientes" };

const PAGE_SIZE = 5;

const requestFirstPage = (accessToken: string) =>
    getParcels(
        accessToken,
        new URLSearchParams({
            page: "1",
            pageSize: String(PAGE_SIZE),
        }).toString()
    );

// La sesión se renueva en proxy.ts: acá solo se lee el access token vigente.
const getInitialParcels = async (): Promise<PagedParcels> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;

    if (!accessToken) throw new Error("No hay una sesión activa.");

    const result = await requestFirstPage(accessToken);
    if ("error" in result) throw new Error(result.error);

    return result.data;
};

export default async function DashboardPage() {
    const initialPage = await getInitialParcels();

    return <MyLands initialPage={initialPage} />;
}
