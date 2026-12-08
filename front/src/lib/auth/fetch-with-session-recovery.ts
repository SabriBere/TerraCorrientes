import {
    AUTH_REFRESH_CONFLICT_HEADER,
    AUTH_REFRESH_RETRY_AFTER_SECONDS,
} from "@/lib/auth/constants";

let refreshConflictWait: Promise<void> | null = null;

const waitForRefreshConflict = (response: Response) => {
    if (refreshConflictWait) return refreshConflictWait;

    const retryAfter = Number(response.headers.get("Retry-After"));
    const delay =
        Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : AUTH_REFRESH_RETRY_AFTER_SECONDS * 1000;

    refreshConflictWait = new Promise<void>((resolve) => {
        window.setTimeout(resolve, delay);
    }).finally(() => {
        refreshConflictWait = null;
    });

    return refreshConflictWait;
};

const isRefreshConflict = (response: Response) =>
    response.status === 409 &&
    response.headers.get(AUTH_REFRESH_CONFLICT_HEADER) === "true";

export const fetchWithSessionRecovery = async (
    input: RequestInfo | URL,
    init?: RequestInit
) => {
    const response = await fetch(input, init);
    if (!isRefreshConflict(response)) return response;

    await waitForRefreshConflict(response);
    return fetch(input, init);
};
