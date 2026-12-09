import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    AUTH_REFRESH_CONFLICT_HEADER,
    AUTH_REFRESH_RETRY_AFTER_SECONDS,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import {
    getCurrentUser,
    login,
    logout,
    register,
    type AuthServiceResult,
    type LoginInput,
    type RegisterInput,
} from "@/services/auth.service";

type AuthRequestBody = Partial<RegisterInput> & {
    action?: "login" | "register" | "refresh";
};

const errorResponse = (message: string, status: number) =>
    NextResponse.json({ message }, { status });

const isSameOrigin = (request: NextRequest) =>
    request.headers.get("origin") === request.nextUrl.origin;

const csrfErrorResponse = () =>
    errorResponse("El origen de la solicitud no está permitido.", 403);

const serviceResponse = <T>(result: AuthServiceResult<T>) =>
    "error" in result
        ? errorResponse(result.error, result.status)
        : NextResponse.json(result.data, { status: result.status });

const markRefreshConflict = (response: NextResponse, status: number) => {
    if (status !== 409) return;

    response.headers.set(AUTH_REFRESH_CONFLICT_HEADER, "true");
    response.headers.set(
        "Retry-After",
        String(AUTH_REFRESH_RETRY_AFTER_SECONDS)
    );
};

const sessionResponse = (result: Awaited<ReturnType<typeof login>>) => {
    if ("error" in result) return serviceResponse(result);

    const response = NextResponse.json({ user: result.data.user });
    setAuthCookies(response, result.data);
    return response;
};

const refreshSession = async (refreshToken: string) => {
    const result = await refreshSessionOnce(refreshToken);

    if (!("error" in result)) return sessionResponse(result);

    const response = serviceResponse(result);
    markRefreshConflict(response, result.status);
    if (result.status === 401) clearAuthCookies(response);
    return response;
};

export async function POST(request: NextRequest) {
    if (!isSameOrigin(request)) return csrfErrorResponse();

    const body = (await request
        .json()
        .catch(() => null)) as AuthRequestBody | null;

    if (!body?.action) return errorResponse("Solicitud inválida.", 400);

    switch (body.action) {
        case "login": {
            if (!body.email || !body.password) {
                return errorResponse("Solicitud inválida.", 400);
            }

            const input: LoginInput = {
                email: body.email,
                password: body.password,
            };
            return sessionResponse(await login(input));
        }

        case "register":
            if (!body.fullName || !body.email || !body.password) {
                return errorResponse("Solicitud inválida.", 400);
            }
            return sessionResponse(
                await register({
                    fullName: body.fullName,
                    email: body.email,
                    password: body.password,
                    producerType: body.producerType,
                    phoneNumber: body.phoneNumber,
                })
            );

        case "refresh": {
            const refreshToken = request.cookies.get(
                REFRESH_TOKEN_COOKIE_NAME
            )?.value;
            if (!refreshToken) {
                return errorResponse("No hay una sesión renovable.", 401);
            }
            return refreshSession(refreshToken);
        }
    }
}

export async function GET(request: NextRequest) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (accessToken) {
        const result = await getCurrentUser(accessToken);

        if (!("error" in result)) {
            return NextResponse.json({ user: result.data });
        }

        if (result.status !== 401) return serviceResponse(result);
    }

    if (refreshToken) return refreshSession(refreshToken);

    const response = errorResponse("No hay una sesión activa.", 401);
    clearAuthCookies(response);
    return response;
}

export async function DELETE(request: NextRequest) {
    if (!isSameOrigin(request)) return csrfErrorResponse();

    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

    if (refreshToken) await logout(refreshToken);

    const response = new NextResponse(null, { status: 204 });
    clearAuthCookies(response);
    return response;
}
