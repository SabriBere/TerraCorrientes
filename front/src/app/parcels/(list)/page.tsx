import type { Metadata } from "next";
import { cookies } from "next/headers";
import { MapFolded } from "@/styles/icons";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
import { getParcels, type PagedParcels } from "@/services/parcel.service";
import EmptyState from "@/commons/states/EmptyState";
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

const getInitialParcels = async (search: string): Promise<PagedParcels> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await requestFirstPage(accessToken, search);
        if (!("error" in result)) return result.data;
        if (result.status !== 401) throw new Error(result.error);
    }

    if (!refreshToken) {
        throw new Error("No hay una sesión activa.");
    }

    const renewedSession = await refreshSessionOnce(refreshToken);
    if ("error" in renewedSession) throw new Error(renewedSession.error);

    const result = await requestFirstPage(
        renewedSession.data.accessToken,
        search
    );
    if ("error" in result) throw new Error(result.error);

    return result.data;
};

const ParcelsEmptyState = ({ search }: { search: string }) => (
    <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
        <EmptyState
            eyebrow="Mis terrenos"
            icon={
                <MapFolded
                    width={40}
                    height={40}
                    color="var(--tc-gold)"
                />
            }
            title={
                search
                    ? "No encontramos terrenos"
                    : "Todavía no registraste terrenos"
            }
            description={
                search
                    ? "Probá con otro nombre."
                    : "Creá tu primer terreno para reunir sus datos y comenzar a evaluarlo."
            }
            tone="amber"
        />
    </section>
);

export default async function ParcelsPage({
    searchParams,
}: ParcelsPageProps) {
    const params = await searchParams;
    const rawSearch = Array.isArray(params.search)
        ? params.search[0]
        : params.search;
    const search = rawSearch?.trim() ?? "";
    const initialPage = await getInitialParcels(search);

    if (!initialPage.items.length) {
        return <ParcelsEmptyState search={search} />;
    }

    return (
        <ParcelsList
            key={search}
            initialPage={initialPage}
            search={search}
        />
    );
}
