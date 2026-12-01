import type { ParcelListItem } from "@/services/parcel.service";

export class ParcelClientError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "ParcelClientError";
    }
}

export const getParcels = async (): Promise<ParcelListItem[]> => {
    const response = await fetch("/api/parcels", { cache: "no-store" });
    const data = (await response.json().catch(() => null)) as
        ParcelListItem[] | { message?: string } | null;

    if (!response.ok) {
        const message =
            data && !Array.isArray(data) && data.message
                ? data.message
                : "No pudimos cargar tus terrenos.";
        throw new ParcelClientError(message, response.status);
    }

    return data as ParcelListItem[];
};
