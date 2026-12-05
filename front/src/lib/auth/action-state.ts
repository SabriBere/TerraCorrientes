export type AuthActionState = {
    error: string | null;
    fieldErrors?: Record<string, string>;
};

export const initialAuthActionState: AuthActionState = { error: null };
