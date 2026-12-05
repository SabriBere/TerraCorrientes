"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "@/lib/auth/client";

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
