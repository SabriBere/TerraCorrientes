"use client";

import Dropdowns from "@/commons/dropdowns/Dropdowns";
import CheckboxGroup from "@/commons/inputs/CheckboxGroup";
import TextArea from "@/commons/inputs/inputText";
import {
    agroActivities,
    analysisReasons,
    accessTypes,
    floodHistoryOptions,
    infrastructureOptions,
    waterSourceOptions,
} from "@/utils/landFormOptions";

type CharacteristicsStepProps = {
    currentUse: string;
    analysisReason: string;
    accessType: string;
    floodHistory: string;
    waterSources: string[];
    infrastructure: string[];
    observations: string;
    onCurrentUseChange: (value: string) => void;
    onAnalysisReasonChange: (value: string) => void;
    onAccessTypeChange: (value: string) => void;
    onFloodHistoryChange: (value: string) => void;
    onWaterSourcesChange: (value: string[]) => void;
    onInfrastructureChange: (value: string[]) => void;
    onObservationsChange: (value: string) => void;
};

const CharacteristicsStep = ({
    currentUse,
    analysisReason,
    accessType,
    floodHistory,
    waterSources,
    infrastructure,
    observations,
    onCurrentUseChange,
    onAnalysisReasonChange,
    onAccessTypeChange,
    onFloodHistoryChange,
    onWaterSourcesChange,
    onInfrastructureChange,
    onObservationsChange,
}: CharacteristicsStepProps) => (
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
                    name="currentUse"
                    label="Uso actual"
                    placeholder="Sin elegir"
                    options={agroActivities}
                    value={currentUse}
                    onChange={(event) => onCurrentUseChange(event.target.value)}
                    containerClassName="mt-[20px]"
                />
                <Dropdowns
                    id="analysis-reason"
                    name="analysisReason"
                    label="Motivo del análisis"
                    placeholder="Sin elegir"
                    options={analysisReasons}
                    value={analysisReason}
                    onChange={(event) =>
                        onAnalysisReasonChange(event.target.value)
                    }
                    containerClassName="mt-[22px]"
                />
            </section>

            <section className="rounded-[26px] border border-line-strong p-[clamp(20px,3vw,28px)]">
                <h4 className="font-mono text-[12px] tracking-[0.18em] text-sage uppercase">
                    Acceso e inundaciones
                </h4>
                <Dropdowns
                    id="access-type"
                    name="accessType"
                    label="Tipo de acceso"
                    placeholder="Sin elegir"
                    options={accessTypes}
                    value={accessType}
                    onChange={(event) => onAccessTypeChange(event.target.value)}
                    containerClassName="mt-[20px]"
                />
                <Dropdowns
                    id="flood-history"
                    name="floodHistory"
                    label="Antecedentes de inundación"
                    placeholder="Sin elegir"
                    options={floodHistoryOptions}
                    value={floodHistory}
                    onChange={(event) =>
                        onFloodHistoryChange(event.target.value)
                    }
                    containerClassName="mt-[22px]"
                />
                <p className="mt-[10px] text-[12px] leading-[1.5] text-text-muted">
                    Es lo que observaste, no una evaluación técnica del riesgo
                    hídrico.
                </p>
            </section>

            <CheckboxGroup
                legend="Fuentes de agua conocidas"
                name="waterSources"
                options={waterSourceOptions}
                value={waterSources}
                onChange={onWaterSourcesChange}
                hint="Si no marcás ninguna, queda como «No informado»."
            />
            <CheckboxGroup
                legend="Infraestructura existente"
                name="infrastructure"
                options={infrastructureOptions}
                value={infrastructure}
                onChange={onInfrastructureChange}
                hint="Si no marcás ninguna, queda como «No informado»."
            />
        </div>

        <TextArea
            id="observations"
            name="observations"
            label="Observaciones"
            labelEnd="Opcional"
            placeholder="Ej.: Durante las lluvias intensas el camino suele complicarse"
            value={observations}
            onChange={(event) => onObservationsChange(event.target.value)}
            rows={4}
            containerClassName="mt-[22px]"
            className="min-h-[120px]"
        />
    </div>
);

export default CharacteristicsStep;
