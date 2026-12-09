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

export type LandUseType =
    | "Unknown"
    | "None"
    | "Livestock"
    | "Agriculture"
    | "Forestry"
    | "Mixed"
    | "Conservation";
export type AnalysisReasonType =
    | "Unknown"
    | "KnowLandCharacteristics"
    | "EvaluatePurchase"
    | "EvaluateProductiveUse"
    | "OrganizeClientInformation"
    | "Other";
export type ParcelAccessType =
    | "Unknown"
    | "PavedRoad"
    | "GravelRoad"
    | "DirtRoad"
    | "NoKnownVehicleAccess";
export type FloodHistoryType = "Unknown" | "Observed" | "NotObserved";
export type WaterSourceType =
    "RiverOrStream" | "LagoonOrWetland" | "WellOrBorehole" | "Reservoir";
export type InfrastructureType =
    | "Fencing"
    | "Electricity"
    | "Shed"
    | "Housing"
    | "Corrals"
    | "InternalRoads";

export type CreateParcelInput = {
    name: string;
    cadastralId?: string;
    latitude?: number;
    longitude?: number;
    areaHectares?: number;
    boundaryGeoJson?: string;
    department?: string;
    currentUse?: LandUseType;
    notes?: string;
    nearbyReference?: string;
    analysisReason?: AnalysisReasonType;
    accessType?: ParcelAccessType;
    floodHistory?: FloodHistoryType;
    waterSources?: WaterSourceType[];
    existingInfrastructure?: InfrastructureType[];
};

export type SoilUnit = {
    id: string;
    symbol: string;
    name: string;
    taxonomy: string;
    usdaClass: string;
    subclassLimitation: string;
    agriculturalAptitude: string;
    livestockAptitude: string;
    forestryAptitude: string;
    surfaceTexture: string;
    drainageClass: string;
    phRange: string;
    organicMatter: string;
    permeability: string;
    floodRisk: string;
    recommendedCrops: string;
    recommendedPastures: string;
    mainLimitations: string;
    agronomicManagementTips: string;
    colorHex: string;
    areaTotalHectares: number;
    boundaryCoordinatesGeoJson: string;
};

export type SoilAnalysisResult = {
    disclaimer: string;
    latitude: number;
    longitude: number;
    areaHectares: number;
    dominantSoilUnit: SoilUnit | null;
    agriculturalScore: number;
    livestockScore: number;
    forestryScore: number;
    carryingCapacity: string;
    executiveSummary: string;
    limitingFactors: string;
    recommendedActions: string;
    recommendedCropList: string[];
    recommendedPastureList: string[];
    evaluatedAt: string;
};

export const assessParcel = async (
    accessToken: string,
    id: string
): Promise<AuthServiceResult<ParcelDetail>> => {
    try {
        const response = await fetch(
            new URL(`/api/Parcels/${encodeURIComponent(id)}/assess`, API_URL),
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                cache: "no-store",
            }
        );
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
                    "No pudimos evaluar el terreno.",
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

export type ParcelDetail = {
    id: string;
    name: string;
    cadastralId: string | null;
    latitude: number;
    longitude: number;
    areaHectares: number;
    boundaryGeoJson: string | null;
    department?: string | null;
    currentUse?: LandUseType | null;
    notes?: string | null;
    createdAt: string;
    updatedAt?: string | null;
    latestAssessment?: SoilAnalysisResult | null;
    nearbyReference?: string | null;
    analysisReason?: AnalysisReasonType | null;
    accessType?: ParcelAccessType | null;
    floodHistory?: FloodHistoryType | null;
    waterSources?: WaterSourceType[];
    existingInfrastructure?: InfrastructureType[];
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

export const getParcelById = async (
    accessToken: string,
    id: string
): Promise<AuthServiceResult<ParcelDetail>> => {
    try {
        const url = new URL(`/api/Parcels/${encodeURIComponent(id)}`, API_URL);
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
                    (response.status === 404
                        ? "No encontramos ese terreno."
                        : "No pudimos cargar el terreno."),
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

export const deleteParcel = async (
    accessToken: string,
    id: string
): Promise<AuthServiceResult<null>> => {
    try {
        const url = new URL(`/api/Parcels/${encodeURIComponent(id)}`, API_URL);
        const response = await fetch(url, {
            method: "DELETE",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });

        if (!response.ok) {
            const data: unknown = await response.json().catch(() => null);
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
                    (response.status === 404
                        ? "No encontramos ese terreno."
                        : "No pudimos eliminar el terreno."),
                status: response.status,
            };
        }

        return { data: null, status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};

export type UpdateParcelInput = CreateParcelInput;

export const updateParcel = async (
    accessToken: string,
    id: string,
    input: UpdateParcelInput
): Promise<AuthServiceResult<ParcelDetail>> => {
    try {
        const url = new URL(`/api/Parcels/${encodeURIComponent(id)}`, API_URL);
        const response = await fetch(url, {
            method: "PATCH",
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
                    (response.status === 404
                        ? "No encontramos ese terreno."
                        : "No pudimos actualizar el terreno."),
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
export const getParcelReport = async (
    accessToken: string,
    id: string
): Promise<AuthServiceResult<ArrayBuffer>> => {
    try {
        const url = new URL(
            `/api/Parcels/${encodeURIComponent(id)}/report`,
            API_URL
        );
        const response = await fetch(url, {
            method: "GET",
            headers: {
                Accept: "application/pdf",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });

        if (!response.ok) {
            const data: unknown = await response.json().catch(() => null);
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
                    (response.status === 404
                        ? "No encontramos ese terreno."
                        : "No pudimos generar el reporte PDF."),
                status: response.status,
            };
        }

        const buffer = await response.arrayBuffer();
        return { data: buffer, status: response.status };
    } catch {
        return {
            error: "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            status: 502,
        };
    }
};
