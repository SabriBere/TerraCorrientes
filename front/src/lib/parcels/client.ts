import type {
    CreateParcelInput,
    ParcelDetail,
    PagedParcels,
    UpdateParcelInput,
} from "@/services/parcel.service";
import { fetchWithSessionRecovery } from "@/lib/auth/fetch-with-session-recovery";

export class ParcelClientError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "ParcelClientError";
    }
}

type GetParcelsParams = {
    page?: number;
    pageSize?: number;
    search?: string;
};

const redirectToLoginIfUnauthorized = (response: Response) => {
    if (response.status === 401) window.location.replace("/login");
};

export const getParcelsByQuery = async (
    params: GetParcelsParams = {}
): Promise<PagedParcels> => {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("pageSize", String(params.pageSize));
    if (params.search?.trim()) query.set("search", params.search.trim());

    const queryString = query.toString();
    const response = await fetchWithSessionRecovery(
        `/api/parcels${queryString ? `?${queryString}` : ""}`,
        { cache: "no-store" }
    );
    const data = (await response.json().catch(() => null)) as
        PagedParcels | { message?: string } | null;

    if (!response.ok) {
        redirectToLoginIfUnauthorized(response);

        const message =
            data && "message" in data && data.message
                ? data.message
                : "No pudimos cargar tus terrenos.";
        throw new ParcelClientError(message, response.status);
    }

    return data as PagedParcels;
};

export const getParcels = (): Promise<PagedParcels> => getParcelsByQuery();

export const createParcel = async (
    input: CreateParcelInput
): Promise<ParcelDetail> => {
    const response = await fetchWithSessionRecovery("/api/parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
    });
    const data = (await response.json().catch(() => null)) as
        ParcelDetail | { message?: string } | null;

    if (!response.ok) {
        redirectToLoginIfUnauthorized(response);

        const message =
            data && "message" in data && data.message
                ? data.message
                : "No pudimos guardar el terreno.";
        throw new ParcelClientError(message, response.status);
    }

    return data as ParcelDetail;
};

export const updateParcel = async (
    id: string,
    input: UpdateParcelInput
): Promise<ParcelDetail> => {
    const response = await fetchWithSessionRecovery(
        `/api/parcels/${encodeURIComponent(id)}`,
        {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        }
    );
    const data = (await response.json().catch(() => null)) as
        ParcelDetail | { message?: string } | null;

    if (!response.ok) {
        redirectToLoginIfUnauthorized(response);

        const message =
            data && "message" in data && data.message
                ? data.message
                : "No pudimos actualizar el terreno.";
        throw new ParcelClientError(message, response.status);
    }

    return data as ParcelDetail;
};

export const assessParcel = async (id: string): Promise<ParcelDetail> => {
    const response = await fetchWithSessionRecovery(
        `/api/parcels/${encodeURIComponent(id)}/assess`,
        { method: "POST" }
    );
    const data = (await response.json().catch(() => null)) as
        ParcelDetail | { message?: string } | null;
    if (!response.ok) {
        redirectToLoginIfUnauthorized(response);
        const message =
            data && "message" in data && data.message
                ? data.message
                : "No pudimos evaluar el terreno.";
        throw new ParcelClientError(message, response.status);
    }
    return data as ParcelDetail;
};
