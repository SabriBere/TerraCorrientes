import { NextRequest, NextResponse } from "next/server";
import {
    getCurrentUser,
    login,
    logout,
    refresh,
    register,
    type AuthServiceResult,
    type RegisterInput,
} from "@/services/auth.service";

type AuthAction = "login" | "register" | "refresh";

type AuthRequestBody = Partial<RegisterInput> & {
    action?: AuthAction;
    refreshToken?: string;
};

const invalidRequest = (message = "Solicitud inválida.") =>
    NextResponse.json({ message }, { status: 400 });

const serviceResponse = <T>(result: AuthServiceResult<T>) =>
    "error" in result
        ? NextResponse.json(
              { message: result.error },
              { status: result.status }
          )
        : NextResponse.json(result.data, { status: result.status });

export async function POST(request: NextRequest) {
    const body = (await request
        .json()
        .catch(() => null)) as AuthRequestBody | null;

    if (!body?.action) return invalidRequest();

    switch (body.action) {
        case "login":
            if (!body.email || !body.password) return invalidRequest();
            return serviceResponse(
                await login({ email: body.email, password: body.password })
            );

        case "register":
            if (!body.fullName || !body.email || !body.password) {
                return invalidRequest();
            }
            return serviceResponse(
                await register({
                    fullName: body.fullName,
                    email: body.email,
                    password: body.password,
                    producerType: body.producerType,
                    phoneNumber: body.phoneNumber,
                })
            );

        case "refresh":
            if (!body.refreshToken) {
                return invalidRequest("El refresh token es requerido.");
            }
            return serviceResponse(await refresh(body.refreshToken));
    }
}

export async function GET(request: NextRequest) {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
        return NextResponse.json(
            { message: "El access token es requerido." },
            { status: 401 }
        );
    }

    return serviceResponse(
        await getCurrentUser(authorization.slice("Bearer ".length))
    );
}

export async function DELETE(request: NextRequest) {
    const body = (await request.json().catch(() => null)) as {
        refreshToken?: string;
    } | null;

    if (!body?.refreshToken) {
        return invalidRequest("El refresh token es requerido.");
    }

    const result = await logout(body.refreshToken);

    return "error" in result
        ? NextResponse.json(
              { message: result.error },
              { status: result.status }
          )
        : new NextResponse(null, { status: 204 });
}
