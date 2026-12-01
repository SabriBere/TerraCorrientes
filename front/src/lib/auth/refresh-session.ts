import "server-only";
import { createHash } from "node:crypto";
import {
    refresh,
    type AuthApiResponse,
    type AuthServiceResult,
} from "@/services/auth.service";

type RefreshResult = AuthServiceResult<AuthApiResponse>;

type RefreshCoordinator = {
    inFlight: Map<string, Promise<RefreshResult>>;
    recent: Map<string, { result: RefreshResult; expiresAt: number }>;
};

const globalRefreshCoordinator = globalThis as typeof globalThis & {
    terraRefreshCoordinator?: RefreshCoordinator;
};

const coordinator =
    globalRefreshCoordinator.terraRefreshCoordinator ??
    (globalRefreshCoordinator.terraRefreshCoordinator = {
        inFlight: new Map(),
        recent: new Map(),
    });

const RECENT_REFRESH_TTL_MS = 3_000;

const tokenKey = (refreshToken: string) =>
    createHash("sha256").update(refreshToken).digest("hex");

export const refreshSessionOnce = (
    refreshToken: string
): Promise<RefreshResult> => {
    const key = tokenKey(refreshToken);
    const now = Date.now();
    const recent = coordinator.recent.get(key);

    if (recent && recent.expiresAt > now) return Promise.resolve(recent.result);
    if (recent) coordinator.recent.delete(key);

    const activeRefresh = coordinator.inFlight.get(key);
    if (activeRefresh) return activeRefresh;

    const refreshPromise = refresh(refreshToken)
        .then((result) => {
            if (!("error" in result)) {
                coordinator.recent.set(key, {
                    result,
                    expiresAt: Date.now() + RECENT_REFRESH_TTL_MS,
                });
            }

            return result;
        })
        .finally(() => coordinator.inFlight.delete(key));

    coordinator.inFlight.set(key, refreshPromise);
    return refreshPromise;
};
