"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
    login,
    logout,
    register,
    type SessionResponse,
} from "@/lib/auth/client";

const useAuthenticatedMutation = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    const onSuccess = (session: SessionResponse) => {
        queryClient.removeQueries({ queryKey: ["parcels"] });
        queryClient.setQueryData(["session"], session);
        router.replace("/dashboard");
        router.refresh();
    };

    return { onSuccess };
};

export const useLogin = () => {
    const { onSuccess } = useAuthenticatedMutation();
    return useMutation({ mutationFn: login, onSuccess });
};

export const useRegister = () => {
    const { onSuccess } = useAuthenticatedMutation();
    return useMutation({ mutationFn: register, onSuccess });
};

export const useLogout = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: logout,
        onSuccess: () => {
            window.addEventListener("pagehide", () => queryClient.clear(), {
                once: true,
            });
            window.location.replace("/");
        },
    });
};
