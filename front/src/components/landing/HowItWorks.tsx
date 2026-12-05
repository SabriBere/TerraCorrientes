import { Lock } from "@/styles/icons";
import StepCard from "@/commons/cards/StepCard";
import Reveal from "@/commons/scroll/Reveal";
import PixelBackground from "../../ilustrations/PixelBackground/PixelBackground";

type Step = {
    title: string;
    description: string;
    status: "available" | "prototype";
    note: string;
    requiresAccount?: boolean;
    href?: string;
    actionLabel?: string;
};

const steps: Step[] = [
    {
        title: "Explorar",
        description:
            "Recorré las 200 áreas en el mapa, alterná capas de cobertura, agua y acceso, y abrí la ficha de cada una.",
        status: "available",
        note: "Sin cuenta",
        href: "#explorar-mapa",
        actionLabel: "Abrir →",
    },
    {
        title: "Aportar datos",
        description:
            "Registrá tu terreno y sumá lo que sabés: uso actual, acceso, anegamientos, agua y mejoras.",
        status: "prototype",
        note: "Con cuenta",
        requiresAccount: true,
    },
    {
        title: "Evaluar",
        description:
            "Generá una evaluación preliminar: resumen, alertas y datos faltantes, con el origen de cada dato a la vista.",
        status: "prototype",
        note: "Con cuenta",
        requiresAccount: true,
    },
    {
        title: "Comparar y guardar",
        description:
            "Compará hasta tres áreas lado a lado y guardá comparaciones y evaluaciones en tu historial.",
        status: "prototype",
        note: "Con cuenta",
        requiresAccount: true,
    },
];

const HowItWorks = () => {
    const gridColumns =
        steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

    return (
        <section
            id="como-funciona"
            className="relative isolate scroll-mt-[86px] overflow-hidden bg-[#0c100f] px-[clamp(20px,4vw,72px)] py-[clamp(64px,9vw,128px)] text-left max-mobile:scroll-mt-[76px]"
        >
            <PixelBackground />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_20%_at_24%_11%,#0c100fe6_0%,transparent_75%),radial-gradient(ellipse_70%_140px_at_50%_0%,#a8ca801a_0%,transparent_100%),linear-gradient(180deg,#0c100f_0%,#0c100fe6_6%,#0c100fc0_16%,#0c100f40_42%,#0c100f50_78%,#0c100f_100%)]" />

            <div className="mx-auto flex max-w-[1480px] flex-col gap-[48px]">
                <div className="flex flex-wrap items-end justify-between gap-[24px]">
                    <div className="flex max-w-[720px] flex-col gap-[16px]">
                        <Reveal variant="up">
                            <h2 className="text-[clamp(32px,3.8vw,56px)] leading-[1.05] font-semibold tracking-[-0.045em] text-[#f2f0e9]">
                                Del mapa a tu análisis, en pocos pasos
                            </h2>
                        </Reveal>
                        <Reveal variant="up" delay={120}>
                            <p className="max-w-[640px] text-[16px] leading-[1.65] text-[#a9b3a6] [text-wrap:pretty]">
                                Los datos del territorio están dispersos. Acá
                                los encontrás juntos, en una ficha por área, más
                                lo que vos sabés de tu terreno.
                            </p>
                        </Reveal>
                    </div>

                    <Reveal variant="up" delay={200}>
                        <div className="flex flex-wrap items-center gap-[14px] text-[12px] text-[#9aa49b]">
                            <span className="inline-flex items-center gap-[7px]">
                                <span className="size-[8px] rounded-full bg-[#a8ca80]" />
                                Disponible
                            </span>
                            <span className="inline-flex items-center gap-[7px]">
                                <span className="size-[8px] rounded-full border-[1.5px] border-dashed border-[#d5b76c]" />
                                Prototipo
                            </span>
                        </div>
                    </Reveal>
                </div>

                <ol
                    className={`grid list-none grid-cols-1 gap-[28px] p-[8px] md:grid-cols-2 ${gridColumns}`}
                >
                    {steps.map((step, index) => (
                        <li key={step.title} className="min-w-0">
                            <Reveal
                                variant="scale"
                                delay={Math.min(index * 140, 600)}
                                className="h-full [&>article]:h-[calc(100%-16px)]"
                            >
                                <StepCard
                                    title={step.title}
                                    description={step.description}
                                    status={step.status}
                                    note={step.note}
                                    noteIcon={
                                        step.requiresAccount ? (
                                            <Lock width={16} height={16} />
                                        ) : undefined
                                    }
                                    href={step.href}
                                    actionLabel={step.actionLabel}
                                />
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default HowItWorks;
