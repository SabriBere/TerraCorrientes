import "server-only";

export interface HealthResponse {
    status: string;
    version: string;
}

const API_URL = process.env.API_URL ?? "http://localhost:5088";

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    const response = await fetch(new URL("/api/health", API_URL), {
        method: "GET",
        headers: {
            Accept: "application/json",
        },
        cache: "no-store",
        signal,
    });

    if (!response.ok) {
        throw new Error(
            `No se pudo consultar el estado de la API (${response.status}).`
        );
    }

    return (await response.json()) as HealthResponse;
}
