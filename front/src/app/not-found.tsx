"use client";

import Link from "next/link";
import useSession from "@/hooks/useSession";
import {
    NotFoundBackground,
    NotFoundLogo,
    NotFoundParcel,
} from "@/ilustrations/NotFound";

export default function NotFound() {
    const { user } = useSession();

    return (
        <main className="relative isolate grid min-h-svh grid-rows-[auto_minmax(0,1fr)_auto] gap-6 overflow-hidden bg-[linear-gradient(180deg,#0c100f_0%,#151e17_14%,#1a251c_50%,#18221a_80%,#121a14_100%)] p-6 sm:p-10 lg:p-14">
            <NotFoundBackground />

            <div className="flex max-w-[520px] flex-col gap-4">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 self-start text-foreground"
                >
                    <NotFoundLogo />
                    <span className="text-[17px] font-semibold tracking-tight">
                        TerraCorrientes
                    </span>
                </Link>
                <h1 className="text-balance text-[clamp(30px,3.6vw,52px)] font-semibold leading-none tracking-[-0.035em] text-foreground">
                    Esta parcela no está en el mapa
                </h1>
                <p className="text-base leading-relaxed text-text">
                    La página que buscás no existe o cambió de dirección.
                </p>
            </div>

            <div className="grid min-h-[260px] place-items-center">
                <NotFoundParcel />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
                <Link
                    href="/"
                    className="rounded-full bg-lime px-6 py-[15px] text-[15px] font-semibold text-ink transition-colors hover:bg-[#d9f78f]"
                >
                    Volver al inicio
                </Link>
                <Link
                    href={user ? "/dashboard" : "/login"}
                    className="rounded-full border border-white/20 bg-white/5 px-[22px] py-[15px] text-[15px] font-semibold text-paper transition-colors hover:border-sage"
                >
                    {user ? "Ir a mi panel" : "Iniciar sesión"}
                </Link>
            </div>
        </main>
    );
}
