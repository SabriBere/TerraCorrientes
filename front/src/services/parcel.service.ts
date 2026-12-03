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

export type PagedParcels = {
    items: ParcelListItem[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};

export type CreateParcelInput = {
    name: string;
    cadastralId?: string;
    latitude?: number;
    longitude?: number;
    areaHectares?: number;
    boundaryGeoJson?: string;
};

export type ParcelDetail = {
    id: string;
    name: string;
    cadastralId: string | null;
    latitude: number;
    longitude: number;
    areaHectares: number;
    boundaryGeoJson: string | null;
    createdAt: string;
    latestAssessment?: unknown;
};

export const createParcel = async (
    accessToken: string,
    input: CreateParcelInput
): Promise<AuthServiceResult<ParcelDetail>> => {
    try {
        const response = await fetch(new URL("/api/Parcels", API_URL), {
            method: "POST",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
            cache: "no-store",
        });
        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            const problem = (data ?? {}) as {
                message?: string;
                detail?: string;
                title?: string;
                errors?: Record<string, string[]>;
            };
            const validationMessage = problem.errors
                ? Object.values(problem.errors).flat()[0]
                : undefined;

            return {
                error:
                    validationMessage ??
                    problem.message ??
                    problem.detail ??
                    problem.title ??
                    "No pudimos guardar el terreno.",
                status: response.status,
            };
        }

        return { data: data as ParcelDetail, status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};

export const getParcels = async (
    accessToken: string,
    query = ""
): Promise<AuthServiceResult<PagedParcels>> => {
    try {
        const url = new URL("/api/Parcels", API_URL);
        url.search = query;
        const response = await fetch(url, {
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

        return { data: data as PagedParcels, status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};
