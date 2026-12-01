"use client";

import { createContext, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLogout } from "@/hooks/useAuth";
import { AuthClientError, getSession } from "@/lib/auth/client";

export type SessionUser = Awaited<ReturnType<typeof getSession>>["user"] & {
    name: string;
};

export type SessionContextValue = {
    user: SessionUser | null;
    logout: () => Promise<void>;
    isLoading: boolean;
    isUnauthenticated: boolean;
};

export const SessionContext = createContext<SessionContextValue | null>(null);

const SessionProvider = ({ children }: { children: ReactNode }) => {
    const session = useQuery({
        queryKey: ["session"],
        queryFn: getSession,
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
    const logoutMutation = useLogout();
    const user = session.data?.user;

    return (
        <SessionContext.Provider
            value={{
                user: user ? { ...user, name: user.fullName } : null,
                logout: logoutMutation.mutateAsync,
                isLoading: session.isPending,
                isUnauthenticated:
                    session.error instanceof AuthClientError &&
                    session.error.status === 401,
            }}
        >
            {children}
        </SessionContext.Provider>
    );
};

export default SessionProvider;
