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
    deleteParcel,
    getParcelById,
    updateParcel,
    type UpdateParcelInput,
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

const loadParcel = async (
    accessToken: string,
    id: string,
    renewedSession?: AuthApiResponse
) => {
    const result = await getParcelById(accessToken, id);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

const saveParcel = async (
    accessToken: string,
    id: string,
    input: UpdateParcelInput,
    renewedSession?: AuthApiResponse
) => {
    const result = await updateParcel(accessToken, id, input);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

const removeParcel = async (
    accessToken: string,
    id: string,
    renewedSession?: AuthApiResponse
) => {
    const result = await deleteParcel(accessToken, id);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : result.status === 204
              ? new NextResponse(null, { status: 204 })
              : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await loadParcel(accessToken, id);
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

    const result = await loadParcel(
        renewedSession.data.accessToken,
        id,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as
        | UpdateParcelInput
        | null;

    if (!body || !body.name?.trim()) {
        return errorResponse(
            "Datos inválidos para actualizar el terreno.",
            400
        );
    }

    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await saveParcel(accessToken, id, body);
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
        id,
        body,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await removeParcel(accessToken, id);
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

    const result = await removeParcel(
        renewedSession.data.accessToken,
        id,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}