"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Info } from "@/styles/icons";
import type { LandFormValues } from "@/commons/forms/CreateMyLands/landForm";

type ReviewSectionProps = {
    title: string;
    onEdit: () => void;
    fields: Array<{ label: string; value?: string }>;
};

type ReviewStepProps = {
    onEditLocation: () => void;
    onEditCharacteristics: () => void;
};

const ReviewSection = ({ title, onEdit, fields }: ReviewSectionProps) => (
    <section className="overflow-hidden rounded-[26px] border border-line-strong">
        <header className="flex items-center justify-between gap-[20px] border-b border-line px-[clamp(20px,3vw,28px)] py-[20px]">
            <h4 className="font-mono text-[12px] tracking-[0.18em] text-sage uppercase">
                {title}
            </h4>
            <button
                type="button"
                onClick={onEdit}
                className="cursor-pointer text-[14px] font-semibold text-lime transition-colors hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
            >
                Editar
            </button>
        </header>

        <dl className="grid gap-x-[28px] px-[clamp(20px,3vw,28px)] py-[14px] tablet:grid-cols-[minmax(170px,0.45fr)_1fr]">
            {fields.map(({ label, value }, index) => (
                <div
                    key={label}
                    className={`grid grid-cols-[minmax(120px,0.45fr)_1fr] gap-[20px] py-[12px] tablet:col-span-2 tablet:grid-cols-subgrid ${index < fields.length - 1 ? "border-b border-line" : ""}`}
                >
                    <dt className="text-text-muted">{label}</dt>
                    <dd
                        className={
                            value
                                ? "text-text-strong"
                                : "font-serif text-[18px] leading-[1.3] text-straw italic"
                        }
                    >
                        {value || "No informado"}
                    </dd>
                </div>
            ))}
        </dl>
    </section>
);

const ReviewStep = ({
    onEditLocation,
    onEditCharacteristics,
}: ReviewStepProps) => {
    const { control } = useFormContext<LandFormValues>();
    const values = useWatch({ control });
    const missingOptionalFields = [
        values.areaHectares,
        values.locationReference,
        values.currentUse,
        values.analysisReason,
        values.accessType,
        values.floodHistory,
        values.waterSources?.join(","),
        values.infrastructure?.join(","),
        values.observations,
    ].filter((value) => !value?.trim()).length;

    return (
        <div>
            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                Revisemos{" "}
                <span className="font-serif font-normal tracking-normal text-lime italic">
                    tu terreno.
                </span>
            </h3>
            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                Confirmá los datos antes de guardarlos. Podés modificarlos
                cuando quieras.
            </p>

            <div className="mt-[28px] grid gap-[20px]">
                <ReviewSection
                    title="Identificación"
                    onEdit={onEditLocation}
                    fields={[
                        { label: "Nombre", value: values.landName },
                        { label: "Departamento", value: values.department },
                        {
                            label: "Localidad o referencia",
                            value: values.locationReference,
                        },
                        {
                            label: "Superficie declarada",
                            value: values.areaHectares
                                ? `${values.areaHectares} ha`
                                : "",
                        },
                        { label: "Latitud", value: values.latitude },
                        { label: "Longitud", value: values.longitude },
                    ]}
                />
                <ReviewSection
                    title="Actividad"
                    onEdit={onEditCharacteristics}
                    fields={[
                        { label: "Uso actual", value: values.currentUse },
                        {
                            label: "Motivo del análisis",
                            value: values.analysisReason,
                        },
                    ]}
                />
                <ReviewSection
                    title="Características"
                    onEdit={onEditCharacteristics}
                    fields={[
                        { label: "Acceso", value: values.accessType },
                        {
                            label: "Fuentes de agua",
                            value: values.waterSources?.join(", "),
                        },
                        {
                            label: "Infraestructura",
                            value: values.infrastructure?.join(", "),
                        },
                        {
                            label: "Inundaciones observadas",
                            value: values.floodHistory,
                        },
                        { label: "Observaciones", value: values.observations },
                    ]}
                />

                {missingOptionalFields > 0 && (
                    <div
                        role="note"
                        className="flex items-start gap-[14px] rounded-[18px] border border-line-strong px-[20px] py-[18px] text-[14px] leading-[1.5] text-text-muted"
                    >
                        <span className="mt-[1px] shrink-0 text-straw">
                            <Info width={22} height={22} />
                        </span>
                        <p>
                            Quedan {missingOptionalFields}{" "}
                            {missingOptionalFields === 1
                                ? "dato sin informar"
                                : "datos sin informar"}
                            . Podés completarlos después desde el detalle del
                            terreno.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReviewStep;
