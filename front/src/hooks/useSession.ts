"use client";

import { useContext } from "react";
import { SessionContext } from "@/providers/SessionProvider";

export { type SessionUser } from "@/providers/SessionProvider";

export default function useSession() {
    const session = useContext(SessionContext);

    if (!session) {
        throw new Error(
            "useSession debe utilizarse dentro de SessionProvider."
        );
    }

    return session;
}
