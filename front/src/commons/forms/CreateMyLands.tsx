"use client";
import { useEffect, useState } from "react";
import { useMyLandStore } from "@/store/MyLandSlice";
import { Close, Info } from "@/styles/icons";
import Button from "@/commons/buttons/Button";
import Dropdowns from "@/commons/dropdowns/Dropdowns";
import Input from "@/commons/inputs/Input";
import InputNumber from "@/commons/inputs/InputNumber";
import {
    agroActivities,
    analysisReasons,
    accessTypes,
    floodHistoryOptions
} from "@/utils/landFormOptions";

const steps = ["Ubicación", "Características", "Revisión"];

const CreateMyLands = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [landName, setLandName] = useState("");
    const [landNameTouched, setLandNameTouched] = useState(false);
    const [department, setDepartment] = useState("");
    const [departmentTouched, setDepartmentTouched] = useState(false);
    const [areaHectares, setAreaHectares] = useState("");
    const [locationReference, setLocationReference] = useState("");
    const [currentUse, setCurrentUse] = useState("");
    const [analysisReason, setAnalysisReason] = useState("");
    const [accessType, setAccessType] = useState("");
    const [floodHistory, setFloodHistory] = useState("");
    const isOpen = useMyLandStore((state) => state.isCreateMyLandModalOpen);
    const closeModal = useMyLandStore((state) => state.closeCreateMyLandModal);
    const areaIsInvalid = areaHectares !== "" && Number(areaHectares) < 1;

    const handleContinue = () => {
        if (currentStep === 0) {
            setLandNameTouched(true);
            setDepartmentTouched(true);

            if (!landName.trim() || !department || areaIsInvalid) return;
        }

        setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
    };

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeModal();
        };

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleEscape);
        };
    }, [closeModal, isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] grid place-items-center bg-night/75 p-[20px] backdrop-blur-[8px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeModal();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-land-title"
                className="flex max-h-[calc(100svh-40px)] w-full max-w-[1120px] flex-col overflow-hidden rounded-[28px] border border-line-strong bg-surface-sunken shadow-card"
            >
                <header className="shrink-0 px-[clamp(24px,4vw,42px)] pt-[28px] pb-[24px]">
                    <div className="flex items-center justify-between gap-[20px]">
                        <h2
                            id="create-land-title"
                            className="font-mono text-[13px] font-medium tracking-[0.2em] text-sage uppercase"
                        >
                            Nuevo terreno
                        </h2>

                        <button
                            type="button"
                            aria-label="Cerrar modal"
                            onClick={closeModal}
                            className="grid size-[48px] cursor-pointer place-items-center rounded-full border border-line-strong text-text-muted transition-colors hover:border-sage hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                        >
                            <Close width={20} height={20} />
                        </button>
                    </div>

                    <ol
                        aria-label="Progreso del formulario"
                        className="mt-[28px] grid grid-cols-3 gap-[14px]"
                    >
                        {steps.map((step, index) => {
                            const isActive = index === currentStep;
                            const isCompleted = index < currentStep;

                            return (
                                <li
                                    key={step}
                                    aria-current={isActive ? "step" : undefined}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`block h-[4px] rounded-full ${isActive || isCompleted ? "bg-lime" : "bg-raised"}`}
                                    />
                                    <span
                                        className={`mt-[12px] flex items-center gap-[10px] text-[15px] font-semibold ${isActive ? "text-text-strong" : isCompleted ? "text-sage" : "text-soft"}`}
                                    >
                                        <strong
                                            className={`font-mono ${isActive || isCompleted ? "text-lime" : "text-soft"}`}
                                        >
                                            {String(index + 1).padStart(2, "0")}
                                        </strong>
                                        {step}
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto border-y border-line px-[clamp(24px,4vw,42px)] py-[28px] text-[14px] leading-[1.6] text-text-muted overscroll-contain">
                    {currentStep === 0 && (
                        <>
                            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                                Primero, contanos{" "}
                                <span className="font-serif font-normal tracking-normal text-lime italic">
                                    dónde está.
                                </span>
                            </h3>
                            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                                Identificá tu terreno con la información que
                                tengas disponible.
                            </p>

                            <Input
                                id="land-name"
                                name="name"
                                type="text"
                                label="Nombre del terreno"
                                placeholder="Ej.: Campo El Ceibo"
                                value={landName}
                                onChange={(event) => {
                                    setLandName(event.target.value);
                                    if (landNameTouched)
                                        setLandNameTouched(true);
                                }}
                                maxLength={60}
                                required
                                error={
                                    landNameTouched && !landName.trim()
                                        ? "Ingresá un nombre para el terreno."
                                        : undefined
                                }
                                labelEnd={`${landName.length}/60`}
                                containerClassName="mt-[28px] max-w-none"
                                autoComplete="off"
                            />

                            <div className="mt-[24px] grid gap-[24px] tablet:grid-cols-2">
                                <Dropdowns
                                    id="department"
                                    name="department"
                                    label="Departamento"
                                    placeholder="Elegí un departamento"
                                    value={department}
                                    onChange={(event) => {
                                        setDepartment(event.target.value);
                                        setDepartmentTouched(true);
                                    }}
                                    onBlur={() => setDepartmentTouched(true)}
                                    error={
                                        departmentTouched && !department
                                            ? "Elegí el departamento donde está el terreno."
                                            : undefined
                                    }
                                    required
                                />

                                <InputNumber
                                    id="area-hectares"
                                    name="areaHectares"
                                    label="Superficie aproximada"
                                    placeholder="1"
                                    value={areaHectares}
                                    onChange={(event) =>
                                        setAreaHectares(event.target.value)
                                    }
                                    min={1}
                                    suffix="ha"
                                    optional
                                    error={
                                        areaIsInvalid
                                            ? "La superficie debe ser de al menos 1 ha."
                                            : undefined
                                    }
                                />
                            </div>

                            <Input
                                id="location-reference"
                                name="locationReference"
                                type="text"
                                label="Localidad o referencia cercana"
                                placeholder="Ej.: A 20 km de Mercedes"
                                value={locationReference}
                                onChange={(event) =>
                                    setLocationReference(event.target.value)
                                }
                                labelEnd="Opcional"
                                containerClassName="mt-[24px] max-w-none"
                                autoComplete="off"
                            />

                            <div
                                role="note"
                                className="mt-[28px] flex items-start gap-[14px] rounded-[18px] border border-line-strong px-[20px] py-[18px] text-[14px] leading-[1.5] text-text-muted"
                            >
                                <span className="mt-[1px] shrink-0 text-straw">
                                    <Info width={22} height={22} />
                                </span>
                                <p>
                                    La superficie y la ubicación son datos que
                                    declarás vos. TerraCorrientes no los
                                    verifica.
                                </p>
                            </div>
                        </>
                    )}

                    {currentStep === 1 && (
                        <div>
                            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                                ¿Qué sabés de{" "}
                                <span className="font-serif font-normal tracking-normal text-lime italic">
                                    este terreno?
                                </span>
                            </h3>
                            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                                Completá lo que conozcas. Podés dejar
                                información pendiente y editarla después.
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
                                        onChange={(event) =>
                                            setCurrentUse(event.target.value)
                                        }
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
                                            setAnalysisReason(
                                                event.target.value
                                            )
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
                                        onChange={(event) =>
                                            setAccessType(event.target.value)
                                        }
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
                                            setFloodHistory(event.target.value)
                                        }
                                        containerClassName="mt-[22px]"
                                    />

                                    <p className="mt-[10px] text-[12px] leading-[1.5] text-text-muted">
                                        Es lo que observaste, no una evaluación
                                        técnica del riesgo hídrico.
                                    </p>
                                </section>
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div>
                            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                                Revisemos{" "}
                                <span className="font-serif font-normal tracking-normal text-lime italic">
                                    tu terreno.
                                </span>
                            </h3>
                            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                                Confirmá los datos antes de guardarlos. Podés
                                modificarlos cuando quieras.
                            </p>
                        </div>
                    )}
                </div>

                <footer className="flex shrink-0 flex-wrap items-center justify-between gap-[18px] px-[clamp(24px,4vw,42px)] py-[22px]">
                    <Button variant="glass" onClick={closeModal}>
                        Cancelar
                    </Button>

                    <div className="ml-auto flex items-center gap-[20px]">
                        {currentStep > 0 && (
                            <Button
                                variant="secondary"
                                onClick={() =>
                                    setCurrentStep((step) => step - 1)
                                }
                            >
                                Anterior
                            </Button>
                        )}
                        <span className="font-mono text-[13px] tracking-[0.1em] text-soft">
                            Paso {currentStep + 1} de {steps.length}
                        </span>
                        <Button
                            onClick={handleContinue}
                            disabled={currentStep === steps.length - 1}
                        >
                            {currentStep === steps.length - 1
                                ? "Guardar terreno"
                                : currentStep === 1
                                  ? "Continuar a revisión"
                                  : "Continuar"}
                        </Button>
                    </div>
                </footer>
            </section>
        </div>
    );
};

export default CreateMyLands;
