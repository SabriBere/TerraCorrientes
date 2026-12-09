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
import { assessParcel } from "@/services/parcel.service";

const errorResponse = (message: string, status: number) =>
    NextResponse.json({ message }, { status });

const runAssessment = async (
    accessToken: string,
    id: string,
    renewedSession?: AuthApiResponse
) => {
    const result = await assessParcel(accessToken, id);
    const response =
        "error" in result
            ? errorResponse(result.error, result.status)
            : NextResponse.json(result.data, { status: result.status });
    if (renewedSession) setAuthCookies(response, renewedSession);
    return { response, status: result.status };
};

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await runAssessment(accessToken, id);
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
        if (renewedSession.status === 409) {
            response.headers.set(AUTH_REFRESH_CONFLICT_HEADER, "true");
            response.headers.set(
                "Retry-After",
                String(AUTH_REFRESH_RETRY_AFTER_SECONDS)
            );
        }
        if (renewedSession.status === 401) clearAuthCookies(response);
        return response;
    }

    const result = await runAssessment(
        renewedSession.data.accessToken,
        id,
        renewedSession.data
    );
    if (result.status === 401) clearAuthCookies(result.response);
    return result.response;
}
