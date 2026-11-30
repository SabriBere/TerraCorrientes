"use client";

import { useQuery } from "@tanstack/react-query";
import { AuthClientError, getSession } from "@/lib/auth/client";
import { useLogout } from "@/hooks/useAuth";

export type SessionUser = Awaited<ReturnType<typeof getSession>>["user"] & {
    name: string;
};

type Session = {
    user: SessionUser | null;
    logout: () => Promise<void>;
    isLoading: boolean;
    isUnauthenticated: boolean;
};

export default function useSession(): Session {
    const session = useQuery({
        queryKey: ["session"],
        queryFn: getSession,
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
    const logoutMutation = useLogout();
    const user = session.data?.user;

    return {
        user: user ? { ...user, name: user.fullName } : null,
        logout: logoutMutation.mutateAsync,
        isLoading: session.isPending,
        isUnauthenticated:
            session.error instanceof AuthClientError &&
            session.error.status === 401,
    };
}
