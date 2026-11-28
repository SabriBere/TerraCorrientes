import { NextRequest, NextResponse } from "next/server";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_COOKIE_NAME,
} from "@/lib/auth/constants";

const AUTH_ROUTES = new Set(["/login", "/register"]);

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const hasSession = Boolean(
        request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value ||
        request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value
    );

    if (pathname.startsWith("/dashboard") && !hasSession) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (AUTH_ROUTES.has(pathname) && hasSession) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/login", "/register"],
};
