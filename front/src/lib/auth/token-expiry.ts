const RENEW_MARGIN_MS = 30_000;

const readExpiration = (accessToken: string): number | null => {
    try {
        const payload = accessToken.split(".")[1];
        if (!payload) return null;

        const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
        const { exp } = JSON.parse(json) as { exp?: unknown };

        return typeof exp === "number" ? exp * 1000 : null;
    } catch {
        return null;
    }
};

/**
 * Indica si conviene renovar la sesión antes de usar el access token.
 * Solo lee el `exp` para decidir cuándo renovar; no valida la firma, eso lo
 * hace la API.
 */
export const shouldRenewAccessToken = (accessToken?: string) => {
    if (!accessToken) return true;

    const expiresAt = readExpiration(accessToken);
    return expiresAt === null || expiresAt - Date.now() <= RENEW_MARGIN_MS;
};
