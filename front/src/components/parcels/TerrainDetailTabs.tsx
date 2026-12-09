"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/commons/buttons/Button";
import { toast } from "@/commons/toast/Toast";
import { assessParcel, ParcelClientError } from "@/lib/parcels/client";
import type { ParcelDetail } from "@/services/parcel.service";
import DataCard from "@/components/parcels/DataCard";
import {
    accessTypeFromApi,
    floodHistoryFromApi,
    infrastructureFromApi,
    landUseFromApi,
    waterSourcesFromApi,
} from "@/utils/landFormOptions";

type TerrainDetailTabsProps = {
    parcel: ParcelDetail;
};

type TabKey = "evaluacion" | "resumen";

const cardClass =
    "rounded-[20px] border border-line bg-[linear-gradient(135deg,color-mix(in_srgb,var(--tc-text-strong)_12%,transparent)_0%,color-mix(in_srgb,var(--tc-text-strong)_3%,transparent)_55%,color-mix(in_srgb,var(--tc-text-strong)_7%,transparent)_100%)] p-6 backdrop-blur-[20px] backdrop-saturate-[1.7]";

const eyebrowClass =
    "font-mono text-[10px] uppercase tracking-[1.2px] text-sprout";

const formatOptionalField = (value?: string | number | null): string | null => {
    if (value === null || value === undefined) return null;
    const text = String(value).trim();
    if (!text || text === "Unknown" || text === "0") return null;
    return text;
};

const formatOptionalList = (items?: (string | number)[]): string | null => {
    if (!items || items.length === 0) return null;
    const valid = items
        .map((item) => String(item).trim())
        .filter((item) => item !== "" && item !== "Unknown" && item !== "0");
    return valid.length > 0 ? valid.join(", ") : null;
};

export default function TerrainDetailTabs({ parcel }: TerrainDetailTabsProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabKey>("evaluacion");
    const [isAssessing, setIsAssessing] = useState(false);
    const [assessmentError, setAssessmentError] = useState<{
        kind: "coverage" | "generic";
        message: string;
    } | null>(null);
    const assessment = parcel.latestAssessment;
    const soil = assessment?.dominantSoilUnit;

    const handleAssess = async () => {
        if (isAssessing) return;
        setIsAssessing(true);
        setAssessmentError(null);
        try {
            await assessParcel(parcel.id);
            toast.success({
                title: assessment
                    ? "Evaluación actualizada"
                    : "Terreno evaluado",
                message: "El informe preliminar ya está disponible.",
            });
            router.refresh();
        } catch (error) {
            const isCoverageError =
                error instanceof ParcelClientError && error.status === 422;
            setAssessmentError({
                kind: isCoverageError ? "coverage" : "generic",
                message:
                    error instanceof ParcelClientError
                        ? error.message
                        : "Ocurrió un problema inesperado. Podés volver a intentarlo.",
            });
            if (!isCoverageError) {
                toast.error({
                    title: "No pudimos evaluar el terreno",
                    message: "Intentá nuevamente en unos instantes.",
                });
            }
        } finally {
            setIsAssessing(false);
        }
    };

    const openLocationEditor = () =>
        window.dispatchEvent(new Event("parcel:edit-location"));

    const evaluatedDate = assessment?.evaluatedAt
        ? new Intl.DateTimeFormat("es-AR", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          }).format(new Date(assessment.evaluatedAt))
        : null;

    return (
        <div>
            <div
                role="tablist"
                aria-label="Secciones del terreno"
                className="mb-8 flex flex-wrap items-center gap-6 border-b border-line"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "evaluacion"}
                    onClick={() => setActiveTab("evaluacion")}
                    className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                        activeTab === "evaluacion"
                            ? "border-lime text-text-strong"
                            : "border-transparent text-text hover:text-text-strong"
                    }`}
                >
                    Evaluación
                    {evaluatedDate ? (
                        <span className="ml-2 font-mono text-[11px] font-normal text-sprout">
                            {evaluatedDate}
                        </span>
                    ) : null}
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "resumen"}
                    onClick={() => setActiveTab("resumen")}
                    className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                        activeTab === "resumen"
                            ? "border-lime text-text-strong"
                            : "border-transparent text-text hover:text-text-strong"
                    }`}
                >
                    Resumen
                </button>
            </div>

            <div aria-live="polite">
                {assessmentError ? (
                    <div
                        role="alert"
                        className="mb-6 rounded-[20px] border border-error/40 bg-error/10 p-5"
                    >
                        <h2 className="font-bold text-text-strong">
                            {assessmentError.kind === "coverage"
                                ? "No pudimos evaluar esta ubicación"
                                : "No pudimos completar la evaluación"}
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm text-text">
                            {assessmentError.message}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {assessmentError.kind === "coverage" ? (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={openLocationEditor}
                                >
                                    Editar coordenadas
                                </Button>
                            ) : null}
                            <Button
                                size="sm"
                                loading={isAssessing}
                                loadingLabel="Evaluando…"
                                onClick={() => void handleAssess()}
                            >
                                Volver a intentar
                            </Button>
                        </div>
                    </div>
                ) : null}
            </div>

            {activeTab === "evaluacion" ? (
                assessment ? (
                    <div role="tabpanel" className="flex flex-col gap-6">
                        <section
                            aria-label="Puntajes de aptitud"
                            className="grid gap-4 tablet:grid-cols-3"
                        >
                            <DataCard
                                label="Aptitud agrícola"
                                value={`${assessment.agriculturalScore} / 100`}
                                source="Estimado"
                                helper={soil?.agriculturalAptitude}
                            />
                            <DataCard
                                label="Aptitud ganadera"
                                value={`${assessment.livestockScore} / 100`}
                                source="Estimado"
                                helper={soil?.livestockAptitude}
                            />
                            <DataCard
                                label="Aptitud forestal"
                                value={`${assessment.forestryScore} / 100`}
                                source="Estimado"
                                helper={soil?.forestryAptitude}
                            />
                        </section>

                        <section
                            aria-label="Información edafológica"
                            className="grid gap-4 tablet:grid-cols-3"
                        >
                            <DataCard
                                label="Unidad de suelo dominante"
                                value={
                                    soil
                                        ? `${soil.symbol} · ${soil.name}`
                                        : null
                                }
                                source="INTA o IGN"
                                helper={soil?.taxonomy}
                            />
                            <DataCard
                                label="Capacidad de carga"
                                value={formatOptionalField(
                                    assessment.carryingCapacity
                                )}
                                source="Estimado"
                            />
                            <DataCard
                                label="Drenaje y riesgo hídrico"
                                value={
                                    soil
                                        ? `${soil.drainageClass} · ${soil.floodRisk}`
                                        : null
                                }
                                source="INTA o IGN"
                                helper={
                                    soil?.phRange
                                        ? `pH: ${soil.phRange}`
                                        : undefined
                                }
                            />
                        </section>

                        <section className="grid gap-4 tablet:grid-cols-2">
                            <article className={cardClass}>
                                <p className={eyebrowClass}>
                                    Resumen ejecutivo
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-text-strong">
                                    {assessment.executiveSummary ||
                                        "Sin resumen ejecutivo disponible."}
                                </p>
                            </article>

                            <article className={cardClass}>
                                <p className={eyebrowClass}>
                                    Limitantes y manejo recomendado
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-text">
                                    <strong className="text-text-strong">
                                        Limitantes:{" "}
                                    </strong>
                                    {assessment.limitingFactors ||
                                        "No informadas"}
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-text">
                                    <strong className="text-text-strong">
                                        Acciones:{" "}
                                    </strong>
                                    {assessment.recommendedActions ||
                                        "No informadas"}
                                </p>
                            </article>
                        </section>

                        {(assessment.recommendedCropList?.length > 0 ||
                            assessment.recommendedPastureList?.length > 0) && (
                            <section className="grid gap-4 tablet:grid-cols-2">
                                <article className={cardClass}>
                                    <p className={eyebrowClass}>
                                        Cultivos recomendados
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {assessment.recommendedCropList.length >
                                        0 ? (
                                            assessment.recommendedCropList.map(
                                                (crop) => (
                                                    <span
                                                        key={crop}
                                                        className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-text-strong"
                                                    >
                                                        {crop}
                                                    </span>
                                                )
                                            )
                                        ) : (
                                            <span className="text-sm text-text">
                                                No informado
                                            </span>
                                        )}
                                    </div>
                                </article>

                                <article className={cardClass}>
                                    <p className={eyebrowClass}>
                                        Pasturas recomendadas
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {assessment.recommendedPastureList
                                            .length > 0 ? (
                                            assessment.recommendedPastureList.map(
                                                (pasture) => (
                                                    <span
                                                        key={pasture}
                                                        className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-text-strong"
                                                    >
                                                        {pasture}
                                                    </span>
                                                )
                                            )
                                        ) : (
                                            <span className="text-sm text-text">
                                                No informado
                                            </span>
                                        )}
                                    </div>
                                </article>
                            </section>
                        )}
                    </div>
                ) : assessmentError ? null : (
                    <article
                        role="tabpanel"
                        className={`${cardClass} flex flex-col items-start gap-3`}
                    >
                        <span className={eyebrowClass}>Sin evaluar</span>
                        <h2 className="text-xl font-bold text-text-strong">
                            Este terreno todavía no tiene una evaluación
                        </h2>
                        <p className="max-w-xl text-sm text-text">
                            Generá un informe preliminar con las coordenadas o
                            el perímetro actualmente guardados.
                        </p>
                        <Button
                            size="sm"
                            loading={isAssessing}
                            loadingLabel="Evaluando…"
                            onClick={() => void handleAssess()}
                        >
                            Evaluar terreno
                        </Button>
                    </article>
                )
            ) : (
                <div
                    role="tabpanel"
                    className="grid gap-6 tablet:grid-cols-[1.6fr_1fr]"
                >
                    <div className="flex flex-col gap-4">
                        <h2 className={eyebrowClass}>
                            Identificación y datos del terreno
                        </h2>
                        <div className="grid gap-4 tablet:grid-cols-2">
                            <DataCard
                                label="Nombre"
                                value={parcel.name}
                                source="Aportado"
                            />
                            <DataCard
                                label="Superficie declarada"
                                value={`${parcel.areaHectares} ha`}
                                source="Aportado"
                            />
                            <DataCard
                                label="Departamento"
                                value={formatOptionalField(parcel.department)}
                                source="Aportado"
                            />
                            <DataCard
                                label="Partida catastral"
                                value={formatOptionalField(parcel.cadastralId)}
                                source="Aportado"
                            />
                            <DataCard
                                label="Localidad o referencia"
                                value={formatOptionalField(
                                    parcel.nearbyReference
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Uso actual"
                                value={formatOptionalField(
                                    landUseFromApi(parcel.currentUse)
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Acceso"
                                value={formatOptionalField(
                                    accessTypeFromApi(parcel.accessType)
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Historial de anegamiento"
                                value={formatOptionalField(
                                    floodHistoryFromApi(parcel.floodHistory)
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Fuentes de agua"
                                value={formatOptionalList(
                                    waterSourcesFromApi(parcel.waterSources)
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Infraestructura"
                                value={formatOptionalList(
                                    infrastructureFromApi(
                                        parcel.existingInfrastructure
                                    )
                                )}
                                source="Aportado"
                            />
                            <DataCard
                                label="Unidad de suelo dominante"
                                value={
                                    soil
                                        ? `${soil.symbol} · ${soil.name}`
                                        : null
                                }
                                source="INTA o IGN"
                            />
                            <DataCard
                                label="Perímetro GeoJSON"
                                value={
                                    parcel.boundaryGeoJson
                                        ? "Perímetro cargado"
                                        : null
                                }
                                source="Aportado"
                            />
                        </div>

                        {parcel.notes ? (
                            <DataCard
                                label="Notas adicionales"
                                value={parcel.notes}
                                source="Aportado"
                            />
                        ) : null}
                    </div>

                    <aside className="flex flex-col gap-4">
                        <h2 className={eyebrowClass}>Ubicación</h2>
                        <div className={`${cardClass} flex flex-col gap-4`}>
                            <div>
                                <p className={eyebrowClass}>Coordenadas</p>
                                <p className="mt-1 text-lg font-bold tabular-nums text-text-strong">
                                    {parcel.latitude.toFixed(5)},{" "}
                                    {parcel.longitude.toFixed(5)}
                                </p>
                            </div>

                            <p className="text-xs leading-relaxed text-text">
                                La visualización de capas de suelo en el
                                Explorador estará disponible próximamente.
                            </p>

                            <span
                                aria-disabled="true"
                                className="inline-flex items-center justify-center rounded-full border border-earth/50 bg-earth/20 px-4 py-2.5 text-xs font-semibold text-straw"
                            >
                                Próximamente
                            </span>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
}
