"use client";

export type SessionUser = {
    name: string;
    email: string;
};

type Session = {
    user: SessionUser | null;
    logout: () => Promise<void>;
};

export default function useSession(): Session {
    // TODO: reemplazar esta sesión provisoria por el contexto de auth/backend.
    return {
        user: {
            name: "Ana Gómez",
            email: "ana@campo.com.ar",
        },
        logout: async () => {
            // TODO: invalidar la sesión en el backend cuando esté conectado.
        },
    };
}
