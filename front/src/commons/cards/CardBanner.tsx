"use client";

import Button from "@/commons/buttons/Button";
import useSession from "@/hooks/useSession";
import { ExternalLink } from "@/styles/icons";
import CtaLayers from "../../ilustrations/CtaLayers";

const CardBanner = () => {
    const { user } = useSession();

    return (
        <section
            id="evaluar-mi-terreno"
            aria-labelledby="card-banner-title"
            className={[
                "relative isolate flex w-full max-w-[1336px] scroll-mt-[100px] items-center overflow-hidden max-mobile:scroll-mt-[86px]",
                "min-h-[clamp(320px,30vw,420px)] rounded-[30px] border border-line",
                "bg-[radial-gradient(ellipse_45%_85%_at_0%_105%,color-mix(in_srgb,var(--tc-sage)_22%,transparent)_0%,transparent_70%),radial-gradient(ellipse_30%_60%_at_70%_0%,color-mix(in_srgb,var(--tc-straw)_8%,transparent)_0%,transparent_70%),linear-gradient(135deg,var(--tc-raised)_0%,var(--tc-base)_60%,var(--tc-night)_100%)]",
                "shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_15%,transparent),0_40px_90px_color-mix(in_srgb,var(--tc-night)_80%,transparent)]",
                "after:pointer-events-none after:absolute after:inset-[-30%_-40%] after:z-[1] after:mix-blend-screen after:content-['']",
                "after:bg-[linear-gradient(110deg,transparent_42%,color-mix(in_srgb,var(--tc-text-strong)_11%,transparent)_49%,color-mix(in_srgb,var(--tc-text-strong)_3%,transparent)_53%,transparent_60%)]",
                "after:animate-card-sweep after:will-change-transform motion-reduce:after:translate-x-[-55%] motion-reduce:after:animate-none",
            ].join(" ")}
        >
            <CtaLayers className="z-0" />

            <div className="relative z-[2] flex max-w-[620px] flex-col gap-[20px] p-[clamp(32px,5vw,72px)] text-left">
                <h2
                    id="card-banner-title"
                    className="m-0 flex flex-col text-[clamp(34px,4vw,62px)] leading-none font-semibold tracking-[-0.05em] text-text-strong"
                >
                    <span>Mirá el territorio</span>
                    <span className="text-grass">antes de decidir.</span>
                </h2>

                <p className="m-0 mb-[6px] text-[clamp(16px,1.3vw,19px)] text-text">
                    Creá tu cuenta, registrá tu terreno y obtené una evaluación
                    preliminar.
                </p>

                <div className="flex flex-wrap gap-[12px] max-[480px]:flex-col">
                    <Button
                        href={user ? "/dashboard" : "/login"}
                        size="lg"
                        icon={<ExternalLink />}
                        className="max-[480px]:w-full"
                    >
                        {user ? "Ir a mi panel" : "Ingresar a la app"}
                    </Button>
                    {!user && (
                        <Button
                            href="/register"
                            variant="glass"
                            size="lg"
                            className="max-[480px]:w-full"
                        >
                            Crear cuenta
                        </Button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CardBanner;
