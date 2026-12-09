"use client";
import Reveal from "@/commons/scroll/Reveal";
import { Plus } from "@/styles/icons";
import { useState } from "react";

const Faq = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);
    const faqs = [
        {
            id: 1,
            q: "¿Los polígonos de suelo son campos en venta?",
            a: "No. Representan unidades geográficas de referencia provenientes de información oficial de suelos. No son parcelas catastrales, límites de propiedad ni campos ofrecidos en venta.",
        },
        {
            id: 2,
            q: "¿Puedo cargar los datos de mi propio terreno?",
            a: "Sí. Desde tu panel registrás su ubicación y superficie, sumás datos como uso, acceso, agua e inundaciones, y generás una evaluación preliminar.",
        },
        {
            id: 3,
            q: "¿Dónde se guardan mis evaluaciones?",
            a: "En tu cuenta, asociadas a cada terreno. Podés volver a consultarlas desde cualquier dispositivo.",
        },
        {
            id: 4,
            q: "¿Necesito una cuenta para usarlo?",
            a: "Sí. Necesitás una cuenta para registrar terrenos, aportar datos, guardar la información y generar evaluaciones preliminares.",
        },
        {
            id: 5,
            q: "¿Sirve para decidir una compra o una siembra?",
            a: "Sirve como primera lectura. No reemplaza un relevamiento en campo, un estudio de suelos ni el asesoramiento de un profesional.",
        },
    ];

    return (
        <section
            id="faq"
            className="scroll-mt-[86px] bg-transparent px-[clamp(20px,4vw,72px)] pt-[clamp(64px,9vw,128px)] pb-[clamp(48px,6vw,80px)] text-left max-mobile:scroll-mt-[76px]"
        >
            <div className="mx-auto grid max-w-[1480px] grid-cols-1 items-start gap-y-[32px] min-[860px]:grid-cols-2 min-[860px]:gap-x-[clamp(32px,6vw,96px)]">
                <div className="flex flex-col gap-[16px] min-[860px]:sticky min-[860px]:top-[120px]">
                    <Reveal variant="side">
                        <h2 className="text-[clamp(32px,3.8vw,56px)] leading-[1.05] font-semibold tracking-[-0.045em] text-text-strong">
                            Antes de empezar
                        </h2>
                    </Reveal>
                    <Reveal variant="side" delay={120}>
                        <p className="text-[14px] text-soft">
                            ¿Otra duda? Escribinos y te respondemos.
                        </p>
                    </Reveal>
                </div>

                <div className="border-t border-[#384239]">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        const questionId = `${faq.id}-question-${index}`;
                        const panelId = `${faq.id}-panel-${index}`;

                        return (
                            <Reveal
                                key={faq.q}
                                variant="up"
                                delay={Math.min(index * 60, 600)}
                            >
                                <article className="border-b border-[#2b342c]">
                                    <h3>
                                        <button
                                            id={questionId}
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            onClick={() =>
                                                setOpenIndex(
                                                    isOpen ? null : index
                                                )
                                            }
                                            className="flex w-full cursor-pointer items-center justify-between gap-[16px] py-[20px] text-left text-[16px] font-bold text-text-strong transition-colors hover:text-[#e4f4ca] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
                                        >
                                            <span>{faq.q}</span>
                                            <span
                                                className={[
                                                    "flex size-[28px] shrink-0 items-center justify-center rounded-full border border-est-line text-[20px] leading-none text-sage",
                                                    "transition-transform duration-[250ms] motion-reduce:transition-none",
                                                    isOpen
                                                        ? "rotate-45"
                                                        : "rotate-0",
                                                ].join(" ")}
                                                aria-hidden="true"
                                            >
                                                <Plus />
                                            </span>
                                        </button>
                                    </h3>

                                    <div
                                        id={panelId}
                                        role="region"
                                        aria-labelledby={questionId}
                                        aria-hidden={!isOpen}
                                        className={[
                                            "grid transition-[grid-template-rows,opacity] duration-[240ms] motion-reduce:transition-none",
                                            isOpen
                                                ? "grid-rows-[1fr] opacity-100"
                                                : "grid-rows-[0fr] opacity-0",
                                        ].join(" ")}
                                    >
                                        <div className="min-h-0 overflow-hidden">
                                            <p className="max-w-[640px] pb-[20px] text-[14px] leading-[1.65] text-[#a9b3a6]">
                                                {faq.a}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Faq;
