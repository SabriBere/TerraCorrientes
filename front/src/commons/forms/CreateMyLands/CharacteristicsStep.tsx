"use client";

import { Controller, useFormContext } from "react-hook-form";
import Dropdowns from "@/commons/dropdowns/Dropdowns";
import CheckboxGroup from "@/commons/inputs/CheckboxGroup";
import TextArea from "@/commons/inputs/inputText";
import type { LandFormValues } from "@/commons/forms/CreateMyLands/landForm";
import {
    agroActivities,
    analysisReasons,
    accessTypes,
    floodHistoryOptions,
    infrastructureOptions,
    waterSourceOptions,
} from "@/utils/landFormOptions";

const CharacteristicsStep = () => {
    const { register, control } = useFormContext<LandFormValues>();

    return (
        <div>
            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                ¿Qué sabés de{" "}
                <span className="font-serif font-normal tracking-normal text-lime italic">
                    este terreno?
                </span>
            </h3>
            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                Completá lo que conozcas. Podés dejar información pendiente y
                editarla después.
            </p>

            <div className="mt-[28px] grid gap-[22px] laptop:grid-cols-2">
                <section className="rounded-[26px] border border-line-strong p-[clamp(20px,3vw,28px)]">
                    <h4 className="font-mono text-[12px] tracking-[0.18em] text-sage uppercase">
                        Actividad
                    </h4>
                    <Dropdowns
                        id="current-use"
                        {...register("currentUse")}
                        label="Uso actual"
                        placeholder="Sin elegir"
                        options={agroActivities}
                        containerClassName="mt-[20px]"
                    />
                    <Dropdowns
                        id="analysis-reason"
                        {...register("analysisReason")}
                        label="Motivo del análisis"
                        placeholder="Sin elegir"
                        options={analysisReasons}
                        containerClassName="mt-[22px]"
                    />
                </section>

                <section className="rounded-[26px] border border-line-strong p-[clamp(20px,3vw,28px)]">
                    <h4 className="font-mono text-[12px] tracking-[0.18em] text-sage uppercase">
                        Acceso e inundaciones
                    </h4>
                    <Dropdowns
                        id="access-type"
                        {...register("accessType")}
                        label="Tipo de acceso"
                        placeholder="Sin elegir"
                        options={accessTypes}
                        containerClassName="mt-[20px]"
                    />
                    <Dropdowns
                        id="flood-history"
                        {...register("floodHistory")}
                        label="Antecedentes de inundación"
                        placeholder="Sin elegir"
                        options={floodHistoryOptions}
                        containerClassName="mt-[22px]"
                    />
                    <p className="mt-[10px] text-[12px] leading-[1.5] text-text-muted">
                        Es lo que observaste, no una evaluación técnica del
                        riesgo hídrico.
                    </p>
                </section>

                <Controller
                    name="waterSources"
                    control={control}
                    render={({ field }) => (
                        <CheckboxGroup
                            legend="Fuentes de agua conocidas"
                            name={field.name}
                            options={waterSourceOptions}
                            value={field.value}
                            onChange={field.onChange}
                            hint="Si no marcás ninguna, queda como «No informado»."
                        />
                    )}
                />
                <Controller
                    name="infrastructure"
                    control={control}
                    render={({ field }) => (
                        <CheckboxGroup
                            legend="Infraestructura existente"
                            name={field.name}
                            options={infrastructureOptions}
                            value={field.value}
                            onChange={field.onChange}
                            hint="Si no marcás ninguna, queda como «No informado»."
                        />
                    )}
                />
            </div>

            <Controller
                name="observations"
                control={control}
                render={({ field }) => (
                    <TextArea
                        id="observations"
                        name={field.name}
                        label="Observaciones"
                        labelEnd="Opcional"
                        placeholder="Ej.: Durante las lluvias intensas el camino suele complicarse"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        rows={4}
                        containerClassName="mt-[22px]"
                        className="min-h-[120px]"
                    />
                )}
            />
        </div>
    );
};

export default CharacteristicsStep;
