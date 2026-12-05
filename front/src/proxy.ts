import { NextRequest, NextResponse } from "next/server";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    LEGACY_AUTH_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { refreshSessionOnce } from "@/lib/auth/refresh-session";
import { shouldRenewAccessToken } from "@/lib/auth/token-expiry";

const AUTH_ROUTES = new Set(["/login", "/register"]);
const isProtectedRoute = (pathname: string) =>
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/parcels" ||
    pathname.startsWith("/parcels/");

// Los Server Components no pueden escribir cookies, así que la renovación se
// hace acá: el proxy sí puede, y además le pasa las cookies nuevas a la página
// que se está renderizando en este mismo request.
const renewSession = async (request: NextRequest, refreshToken: string) => {
    const result = await refreshSessionOnce(refreshToken);

    if ("error" in result) {
        if (result.status !== 401) return NextResponse.next();

        const response = NextResponse.redirect(new URL("/login", request.url));
        clearAuthCookies(response);
        return response;
    }

    request.cookies.set(ACCESS_TOKEN_COOKIE_NAME, result.data.accessToken);
    request.cookies.set(REFRESH_TOKEN_COOKIE_NAME, result.data.refreshToken);
    request.cookies.delete(LEGACY_AUTH_COOKIE_NAME);

    const response = NextResponse.next({ request });
    setAuthCookies(response, result.data);
    return response;
};

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
    const hasSession = Boolean(accessToken || refreshToken);

    if (isProtectedRoute(pathname)) {
        if (!hasSession) {
            return NextResponse.redirect(new URL("/login", request.url));
        }

        if (refreshToken && shouldRenewAccessToken(accessToken)) {
            return await renewSession(request, refreshToken);
        }
    }

    if (AUTH_ROUTES.has(pathname) && hasSession) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/parcels/:path*", "/login", "/register"],
};
