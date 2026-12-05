import type { Metadata } from "next";
import { cookies } from "next/headers";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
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

const getInitialParcels = async (): Promise<PagedParcels> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await requestFirstPage(accessToken);
        if (!("error" in result)) return result.data;
        if (result.status !== 401) throw new Error(result.error);
    }

    if (!refreshToken) throw new Error("No hay una sesión activa.");

    const renewedSession = await refreshSessionOnce(refreshToken);
    if ("error" in renewedSession) throw new Error(renewedSession.error);

    const result = await requestFirstPage(renewedSession.data.accessToken);
    if ("error" in result) throw new Error(result.error);

    return result.data;
};

export default async function DashboardPage() {
    const initialPage = await getInitialParcels();

    return <MyLands initialPage={initialPage} />;
}
