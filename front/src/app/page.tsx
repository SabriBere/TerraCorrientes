import ComingSoon, { TerraCorrientesLogo } from "@/ilustrations/ComingSoon";

export default function Home() {
    return (
        <main className="relative isolate grid min-h-svh grid-rows-[auto_1fr_auto] gap-4 overflow-hidden bg-[radial-gradient(45%_55%_at_92%_8%,#c8f06a26_0%,transparent_70%),radial-gradient(40%_45%_at_0%_100%,#a8ca801a_0%,transparent_70%),linear-gradient(180deg,#0a0e0c_0%,#0f1611_60%,#141d16_100%)] p-6 sm:p-10 lg:p-14">
            <ComingSoon />

            <header className="flex items-center gap-3">
                <TerraCorrientesLogo />
                <span className="text-lg font-semibold tracking-tight text-foreground">
                    TerraCorrientes
                </span>
            </header>

            <section className="flex max-w-3xl flex-col gap-5 self-center">
                <span className="inline-flex items-center gap-2.5 self-start rounded-full border border-white/15 bg-base/70 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.1em] text-text">
                    <i
                        className="size-1.5 rounded-full bg-lime animate-tc-pulse motion-reduce:animate-none"
                        aria-hidden="true"
                    />
                    En desarrollo
                </span>

                <h1 className="text-[clamp(38px,min(10.5vw,15svh),128px)] font-semibold leading-[0.92] tracking-[-0.055em] text-foreground">
                    Próximamente
                    <span className="block font-serif font-normal italic tracking-[-0.02em] text-lime">
                        TerraCorrientes.
                    </span>
                </h1>

                <p className="max-w-[520px] text-base leading-relaxed text-text sm:text-lg">
                    Contexto territorial público de Corrientes para investigar
                    un terreno antes de avanzar.
                </p>
            </section>

            <footer className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.1em] text-soft">
                <span>Corrientes, leída en capas</span>
                <span>© {new Date().getFullYear()} TerraCorrientes</span>
            </footer>
        </main>
    );
}
