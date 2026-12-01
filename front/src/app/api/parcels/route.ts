import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import type { AuthApiResponse } from "@/services/auth.service";
import { getParcels } from "@/services/parcel.service";

const errorResponse = (message: string, status: number) =>
    NextResponse.json({ message }, { status });

const loadParcels = async (
    accessToken: string,
    renewedSession?: AuthApiResponse
) => {
    const result = await getParcels(accessToken);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });

    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

export async function GET(request: NextRequest) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await loadParcels(accessToken);
        if (result.status !== 401) return result.response;
    }

    if (!refreshToken) {
        const response = errorResponse("No hay una sesión activa.", 401);
        clearAuthCookies(response);
        return response;
    }

    const renewedSession = await refreshSessionOnce(refreshToken);
    if ("error" in renewedSession) {
        const response = errorResponse(
            renewedSession.error,
            renewedSession.status
        );
        if (renewedSession.status === 401) clearAuthCookies(response);
        return response;
    }

    const result = await loadParcels(
        renewedSession.data.accessToken,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}
