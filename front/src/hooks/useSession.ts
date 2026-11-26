"use client";

export type SessionUser = {
    name: string;
    email: string;
};

type Session = {
    user: SessionUser | null;
};

export default function useSession(): Session {
    // TODO: reemplazar esta sesión provisoria por el contexto de auth/backend.
    return {
        user: {
            name: "Ana Gómez",
            email: "ana@campo.com.ar",
        },
    };
}
