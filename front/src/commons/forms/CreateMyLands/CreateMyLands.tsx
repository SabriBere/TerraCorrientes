"use client";
import { useCallback, useEffect, useState } from "react";
import { useMyLandStore } from "@/store/MyLandSlice";
import { Close } from "@/styles/icons";
import Button from "@/commons/buttons/Button";
import LocationStep from "@/commons/forms/CreateMyLands/LocationStep";
import CharacteristicsStep from "@/commons/forms/CreateMyLands/CharacteristicsStep";
import ReviewStep from "@/commons/forms/CreateMyLands/ReviewStep";

const steps = ["Ubicación", "Características", "Revisión"];

const CreateMyLands = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [highestStepReached, setHighestStepReached] = useState(0);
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
    const [waterSources, setWaterSources] = useState<string[]>([]);
    const [infrastructure, setInfrastructure] = useState<string[]>([]);
    const [observations, setObservations] = useState("");
    const [showDiscardConfirmation, setShowDiscardConfirmation] =
        useState(false);
    const isOpen = useMyLandStore((state) => state.isCreateMyLandModalOpen);
    const closeModal = useMyLandStore((state) => state.closeCreateMyLandModal);
    const areaIsInvalid = areaHectares !== "" && Number(areaHectares) < 1;
    const hasUnsavedChanges = Boolean(
        landName ||
        department ||
        areaHectares ||
        locationReference ||
        currentUse ||
        analysisReason ||
        accessType ||
        floodHistory ||
        waterSources.length ||
        infrastructure.length ||
        observations
    );

    const missingOptionalFields = [
        areaHectares,
        locationReference,
        currentUse,
        analysisReason,
        accessType,
        floodHistory,
        waterSources.join(","),
        infrastructure.join(","),
        observations,
    ].filter((value) => !value.trim()).length;

    const handleContinue = () => {
        if (currentStep === 0) {
            setLandNameTouched(true);
            setDepartmentTouched(true);

            if (!landName.trim() || !department || areaIsInvalid) return;
        }

        const nextStep = Math.min(currentStep + 1, steps.length - 1);
        setCurrentStep(nextStep);
        setHighestStepReached((step) => Math.max(step, nextStep));
    };

    const handleRequestClose = useCallback(() => {
        if (hasUnsavedChanges) {
            setShowDiscardConfirmation(true);
            return;
        }

        closeModal();
    }, [closeModal, hasUnsavedChanges]);

    const handleDiscard = () => {
        setCurrentStep(0);
        setHighestStepReached(0);
        setLandName("");
        setLandNameTouched(false);
        setDepartment("");
        setDepartmentTouched(false);
        setAreaHectares("");
        setLocationReference("");
        setCurrentUse("");
        setAnalysisReason("");
        setAccessType("");
        setFloodHistory("");
        setWaterSources([]);
        setInfrastructure([]);
        setObservations("");
        setShowDiscardConfirmation(false);
        closeModal();
    };

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;

            if (showDiscardConfirmation) {
                setShowDiscardConfirmation(false);
                return;
            }

            handleRequestClose();
        };

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleEscape);
        };
    }, [handleRequestClose, isOpen, showDiscardConfirmation]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] grid place-items-center bg-night/75 p-[20px] backdrop-blur-[8px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) handleRequestClose();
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
                            onClick={handleRequestClose}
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
                            const isAvailable = index <= highestStepReached;

                            return (
                                <li
                                    key={step}
                                    aria-current={isActive ? "step" : undefined}
                                >
                                    <button
                                        type="button"
                                        disabled={!isAvailable}
                                        onClick={() => setCurrentStep(index)}
                                        className="w-full cursor-pointer rounded-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage disabled:cursor-not-allowed"
                                        aria-label={`${step}${isActive ? ", paso actual" : ""}`}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`block h-[4px] rounded-full transition-colors ${isActive ? "bg-lime" : isAvailable ? "bg-forest" : "bg-raised"}`}
                                        />
                                        <span
                                            className={`mt-[12px] flex items-center gap-[10px] text-[15px] font-semibold transition-colors ${isActive ? "text-text-strong" : isAvailable ? "text-sage hover:text-text-strong" : "text-soft"}`}
                                        >
                                            <strong
                                                className={`font-mono ${isActive ? "text-lime" : isAvailable ? "text-sage" : "text-soft"}`}
                                            >
                                                {String(index + 1).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </strong>
                                            {step}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto border-y border-line px-[clamp(24px,4vw,42px)] py-[28px] text-[14px] leading-[1.6] text-text-muted overscroll-contain">
                    {currentStep === 0 && (
                        <LocationStep
                            landName={landName}
                            landNameTouched={landNameTouched}
                            department={department}
                            departmentTouched={departmentTouched}
                            areaHectares={areaHectares}
                            areaIsInvalid={areaIsInvalid}
                            locationReference={locationReference}
                            onLandNameChange={setLandName}
                            onDepartmentChange={(value) => {
                                setDepartment(value);
                                setDepartmentTouched(true);
                            }}
                            onDepartmentBlur={() => setDepartmentTouched(true)}
                            onAreaHectaresChange={setAreaHectares}
                            onLocationReferenceChange={setLocationReference}
                        />
                    )}

                    {currentStep === 1 && (
                        <CharacteristicsStep
                            currentUse={currentUse}
                            analysisReason={analysisReason}
                            accessType={accessType}
                            floodHistory={floodHistory}
                            waterSources={waterSources}
                            infrastructure={infrastructure}
                            observations={observations}
                            onCurrentUseChange={setCurrentUse}
                            onAnalysisReasonChange={setAnalysisReason}
                            onAccessTypeChange={setAccessType}
                            onFloodHistoryChange={setFloodHistory}
                            onWaterSourcesChange={setWaterSources}
                            onInfrastructureChange={setInfrastructure}
                            onObservationsChange={setObservations}
                        />
                    )}

                    {currentStep === 2 && (
                        <ReviewStep
                            landName={landName}
                            department={department}
                            locationReference={locationReference}
                            areaHectares={areaHectares}
                            currentUse={currentUse}
                            analysisReason={analysisReason}
                            accessType={accessType}
                            floodHistory={floodHistory}
                            waterSources={waterSources}
                            infrastructure={infrastructure}
                            observations={observations}
                            missingOptionalFields={missingOptionalFields}
                            onEditLocation={() => setCurrentStep(0)}
                            onEditCharacteristics={() => setCurrentStep(1)}
                        />
                    )}
                </div>

                {showDiscardConfirmation ? (
                    <div
                        role="alertdialog"
                        aria-labelledby="discard-title"
                        aria-describedby="discard-description"
                        className="shrink-0 p-[clamp(16px,3vw,28px)]"
                    >
                        <div className="flex flex-col gap-[20px] rounded-[22px] border border-straw/50 bg-user-bg px-[clamp(20px,3vw,28px)] py-[20px] tablet:flex-row tablet:items-center tablet:justify-between">
                            <p
                                id="discard-description"
                                className="text-[16px] text-user-fg"
                            >
                                <span id="discard-title">
                                    Tenés cambios sin guardar.
                                </span>{" "}
                                ¿Querés descartarlos?
                            </p>

                            <div className="flex flex-wrap gap-[12px] tablet:shrink-0">
                                <Button
                                    variant="glass"
                                    onClick={() =>
                                        setShowDiscardConfirmation(false)
                                    }
                                >
                                    Seguir editando
                                </Button>
                                <Button variant="warn" onClick={handleDiscard}>
                                    Descartar
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <footer className="flex shrink-0 items-center justify-between gap-[12px] px-[clamp(16px,4vw,42px)] py-[22px] tablet:gap-[20px]">
                        <Button
                            variant="glass"
                            onClick={() =>
                                currentStep > 0
                                    ? setCurrentStep((step) => step - 1)
                                    : handleRequestClose()
                            }
                            className="max-mobile:px-[18px] max-mobile:text-[14px]"
                        >
                            {currentStep > 0 ? "Volver" : "Cancelar"}
                        </Button>

                        <div className="ml-auto flex min-w-0 items-center gap-[20px]">
                            <span className="hidden font-mono text-[13px] tracking-[0.1em] text-soft laptop:inline">
                                Paso {currentStep + 1} de {steps.length}
                            </span>
                            <Button
                                onClick={handleContinue}
                                className="max-mobile:px-[18px] max-mobile:text-[14px]"
                            >
                                {currentStep === steps.length - 1
                                    ? "Guardar terreno"
                                    : currentStep === 1
                                      ? "Continuar a revisión"
                                      : "Continuar"}
                            </Button>
                        </div>
                    </footer>
                )}
            </section>
        </div>
    );
};

export default CreateMyLands;
