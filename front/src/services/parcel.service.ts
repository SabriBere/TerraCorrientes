"use server";

import type { AuthServiceResult } from "@/services/auth.service";

const API_URL = process.env.API_URL ?? "http://localhost:5088";

export type ParcelListItem = {
    id: string;
    name: string;
    cadastralId: string | null;
    latitude: number;
    longitude: number;
    areaHectares: number;
    dominantSoilSymbol: string;
    dominantSoilName: string;
    agriculturalScore: number;
    livestockScore: number;
    createdAt: string;
};

export const getParcels = async (
    accessToken: string
): Promise<AuthServiceResult<ParcelListItem[]>> => {
    try {
        const response = await fetch(new URL("/api/Parcels", API_URL), {
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });
        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            const problem = (data ?? {}) as {
                message?: string;
                detail?: string;
                title?: string;
            };

            return {
                error:
                    problem.message ??
                    problem.detail ??
                    problem.title ??
                    "No pudimos cargar tus terrenos.",
                status: response.status,
            };
        }

        return { data: data as ParcelListItem[], status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};
