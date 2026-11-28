import "server-only";

import type { NextResponse } from "next/server";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    LEGACY_AUTH_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import type { AuthApiResponse } from "@/services/auth.service";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

export const setAuthCookies = (
    response: NextResponse,
    auth: AuthApiResponse
) => {
    response.cookies.set(ACCESS_TOKEN_COOKIE_NAME, auth.accessToken, {
        ...cookieOptions,
        expires: new Date(auth.accessTokenExpiration),
    });
    response.cookies.set(REFRESH_TOKEN_COOKIE_NAME, auth.refreshToken, {
        ...cookieOptions,
        expires: new Date(auth.refreshTokenExpiration),
    });
    response.cookies.set(LEGACY_AUTH_COOKIE_NAME, "", {
        ...cookieOptions,
        expires: new Date(0),
    });
};

export const clearAuthCookies = (response: NextResponse) => {
    for (const name of [
        ACCESS_TOKEN_COOKIE_NAME,
        REFRESH_TOKEN_COOKIE_NAME,
        LEGACY_AUTH_COOKIE_NAME,
    ]) {
        response.cookies.set(name, "", {
            ...cookieOptions,
            expires: new Date(0),
        });
    }
};
