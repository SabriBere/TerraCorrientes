import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    AUTH_REFRESH_CONFLICT_HEADER,
    AUTH_REFRESH_RETRY_AFTER_SECONDS,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import type { AuthApiResponse } from "@/services/auth.service";
import {
    createParcel,
    getParcels,
    type CreateParcelInput,
} from "@/services/parcel.service";

const errorResponse = (message: string, status: number) =>
    NextResponse.json({ message }, { status });

const refreshErrorResponse = (message: string, status: number) => {
    const response = errorResponse(message, status);

    if (status === 409) {
        response.headers.set(AUTH_REFRESH_CONFLICT_HEADER, "true");
        response.headers.set(
            "Retry-After",
            String(AUTH_REFRESH_RETRY_AFTER_SECONDS)
        );
    }

    if (status === 401) clearAuthCookies(response);
    return response;
};

const loadParcels = async (
    accessToken: string,
    query: string,
    renewedSession?: AuthApiResponse
) => {
    const result = await getParcels(accessToken, query);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

const saveParcel = async (
    accessToken: string,
    input: CreateParcelInput,
    renewedSession?: AuthApiResponse
) => {
    const result = await createParcel(accessToken, input);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.toString();
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await loadParcels(accessToken, query);
        if (result.status !== 401) return result.response;
    }

    if (!refreshToken) {
        const response = errorResponse("No hay una sesión activa.", 401);
        clearAuthCookies(response);
        return response;
    }

    const renewedSession = await refreshSessionOnce(refreshToken);
    if ("error" in renewedSession) {
        return refreshErrorResponse(
            renewedSession.error,
            renewedSession.status
        );
    }

    const result = await loadParcels(
        renewedSession.data.accessToken,
        query,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}

export async function POST(request: NextRequest) {
    const input = (await request
        .json()
        .catch(() => null)) as CreateParcelInput | null;
    if (!input)
        return errorResponse("El cuerpo de la solicitud es inválido.", 400);

    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await saveParcel(accessToken, input);
        if (result.status !== 401) return result.response;
    }

    if (!refreshToken) {
        const response = errorResponse("No hay una sesión activa.", 401);
        clearAuthCookies(response);
        return response;
    }

    const renewedSession = await refreshSessionOnce(refreshToken);
    if ("error" in renewedSession) {
        return refreshErrorResponse(
            renewedSession.error,
            renewedSession.status
        );
    }

    const result = await saveParcel(
        renewedSession.data.accessToken,
        input,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}
