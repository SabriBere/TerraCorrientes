"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMyLandStore } from "@/store/MyLandSlice";
import { Close } from "@/styles/icons";
import Button from "@/commons/buttons/Button";
import { toast } from "@/commons/toast/Toast";
import {
    createParcel,
    ParcelClientError,
    updateParcel,
} from "@/lib/parcels/client";
import type { ParcelDetail } from "@/services/parcel.service";
import LocationStep from "@/commons/forms/CreateMyLands/LocationStep";
import CharacteristicsStep from "@/commons/forms/CreateMyLands/CharacteristicsStep";
import ReviewStep from "@/commons/forms/CreateMyLands/ReviewStep";
import {
    landFormDefaultValues,
    type LandFormValues,
} from "@/commons/forms/CreateMyLands/landForm";
import {
    accessTypeFromApi,
    accessTypeToApi,
    analysisReasonFromApi,
    analysisReasonToApi,
    floodHistoryFromApi,
    floodHistoryToApi,
    infrastructureFromApi,
    infrastructureToApi,
    landUseFromApi,
    landUseToApi,
    waterSourcesFromApi,
    waterSourcesToApi,
} from "@/utils/landFormOptions";

type CreateMyLandsProps = {
    parcel?: ParcelDetail;
    isOpen?: boolean;
    onClose?: () => void;
};

const steps = ["Ubicación", "Características", "Revisión"];

const mapParcelToFormValues = (parcel: ParcelDetail): LandFormValues => ({
    landName: parcel.name ?? "",
    department: parcel.department ?? "",
    areaHectares: parcel.areaHectares ? String(parcel.areaHectares) : "",
    latitude: parcel.latitude !== undefined ? String(parcel.latitude) : "",
    longitude: parcel.longitude !== undefined ? String(parcel.longitude) : "",
    locationReference: parcel.nearbyReference ?? "",
    currentUse: landUseFromApi(parcel.currentUse),
    analysisReason: analysisReasonFromApi(parcel.analysisReason),
    accessType: accessTypeFromApi(parcel.accessType),
    floodHistory: floodHistoryFromApi(parcel.floodHistory),
    waterSources: waterSourcesFromApi(parcel.waterSources),
    infrastructure: infrastructureFromApi(parcel.existingInfrastructure),
    observations: parcel.notes ?? "",
});

const getParcelErrorMessage = (error: unknown) => {
    if (!(error instanceof ParcelClientError)) {
        return "Ocurrió un error inesperado. Intentá nuevamente.";
    }

    if (error.message.includes("fuera del área de cobertura")) {
        return "Las coordenadas están fuera del área de cobertura actual.";
    }

    if (error.message.length > 120) {
        return "Revisá los datos ingresados e intentá nuevamente.";
    }

    return error.message;
};

const CreateMyLands = ({
    parcel,
    isOpen: isOpenProp,
    onClose: onCloseProp,
}: CreateMyLandsProps) => {
    const isEditMode = Boolean(parcel);
    const initialValues = useMemo(
        () => (parcel ? mapParcelToFormValues(parcel) : landFormDefaultValues),
        [parcel]
    );

    const [currentStep, setCurrentStep] = useState(0);
    const [highestStepReached, setHighestStepReached] = useState(
        isEditMode ? steps.length - 1 : 0
    );
    const [showDiscardConfirmation, setShowDiscardConfirmation] =
        useState(false);

    const form = useForm<LandFormValues>({
        defaultValues: initialValues,
        mode: "onTouched",
        shouldUnregister: false,
    });

    const {
        formState: { isDirty },
        reset,
        trigger,
        handleSubmit,
    } = form;

    const router = useRouter();
    const queryClient = useQueryClient();
    const storeIsOpen = useMyLandStore(
        (state) => state.isCreateMyLandModalOpen
    );
    const storeCloseModal = useMyLandStore(
        (state) => state.closeCreateMyLandModal
    );

    const isOpen = isOpenProp !== undefined ? isOpenProp : storeIsOpen;
    const closeModal = useCallback(() => {
        if (onCloseProp) {
            onCloseProp();
            return;
        }
        storeCloseModal();
    }, [onCloseProp, storeCloseModal]);

    useEffect(() => {
        if (!isOpen) return;
        reset(initialValues);
        setCurrentStep(0);
        setHighestStepReached(isEditMode ? steps.length - 1 : 0);
        setShowDiscardConfirmation(false);
    }, [initialValues, isEditMode, isOpen, reset]);

    const saveParcelMutation = useMutation({
        mutationFn: (values: LandFormValues) => {
            const payload = {
                name: values.landName.trim(),
                latitude: Number(values.latitude),
                longitude: Number(values.longitude),
                department: values.department,
                nearbyReference: values.locationReference,
                currentUse: landUseToApi(values.currentUse),
                analysisReason: analysisReasonToApi(values.analysisReason),
                accessType: accessTypeToApi(values.accessType),
                floodHistory: floodHistoryToApi(values.floodHistory),
                waterSources: waterSourcesToApi(values.waterSources),
                existingInfrastructure: infrastructureToApi(
                    values.infrastructure
                ),
                notes: values.observations,
                ...(values.areaHectares
                    ? { areaHectares: Number(values.areaHectares) }
                    : {}),
            };

            if (isEditMode && parcel) {
                return updateParcel(parcel.id, payload);
            }

            return createParcel(payload);
        },
        onSuccess: async (savedParcel) => {
            await queryClient.invalidateQueries({ queryKey: ["parcels"] });
            reset(
                isEditMode
                    ? mapParcelToFormValues(savedParcel)
                    : landFormDefaultValues
            );
            setCurrentStep(0);
            setHighestStepReached(isEditMode ? steps.length - 1 : 0);
            closeModal();
            if (isEditMode) router.refresh();
            toast.success({
                title: isEditMode ? "Terreno actualizado" : "Terreno guardado",
                message: isEditMode
                    ? `${savedParcel.name} se actualizó correctamente.`
                    : `${savedParcel.name} se creó correctamente.`,
            });
        },
        onError: (error) => {
            toast.error({
                title: isEditMode
                    ? "No pudimos actualizar el terreno"
                    : "No pudimos guardar el terreno",
                message: getParcelErrorMessage(error),
            });
        },
    });

    const handleContinue = async () => {
        if (currentStep === 0) {
            const isLocationValid = await trigger(
                [
                    "landName",
                    "department",
                    "areaHectares",
                    "latitude",
                    "longitude",
                ],
                { shouldFocus: true }
            );
            if (!isLocationValid) return;
        }

        const nextStep = Math.min(currentStep + 1, steps.length - 1);
        setCurrentStep(nextStep);
        setHighestStepReached((step) => Math.max(step, nextStep));
    };

    const handleSave = handleSubmit((values) => {
        saveParcelMutation.mutate(values);
    });

    const handleRequestClose = useCallback(() => {
        if (isDirty) {
            setShowDiscardConfirmation(true);
            return;
        }

        closeModal();
    }, [closeModal, isDirty]);

    const handleDiscard = () => {
        setCurrentStep(0);
        setHighestStepReached(isEditMode ? steps.length - 1 : 0);
        reset(initialValues);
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
        <FormProvider {...form}>
            <div
                className="fixed inset-0 z-[100] grid place-items-center bg-night/75 p-[20px] backdrop-blur-[8px]"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget)
                        handleRequestClose();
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
                                {isEditMode
                                    ? "Editar terreno"
                                    : "Nuevo terreno"}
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
                                        aria-current={
                                            isActive ? "step" : undefined
                                        }
                                    >
                                        <button
                                            type="button"
                                            disabled={!isAvailable}
                                            onClick={() =>
                                                setCurrentStep(index)
                                            }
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
                        {currentStep === 0 && <LocationStep />}

                        {currentStep === 1 && <CharacteristicsStep />}

                        {currentStep === 2 && (
                            <ReviewStep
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
                                    <Button
                                        variant="warn"
                                        onClick={handleDiscard}
                                    >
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
                                    onClick={
                                        currentStep === steps.length - 1
                                            ? handleSave
                                            : handleContinue
                                    }
                                    loading={saveParcelMutation.isPending}
                                    loadingLabel="Guardando..."
                                    disabled={saveParcelMutation.isPending}
                                    className="max-mobile:px-[18px] max-mobile:text-[14px]"
                                >
                                    {currentStep === steps.length - 1
                                        ? isEditMode
                                            ? "Guardar cambios"
                                            : "Guardar terreno"
                                        : currentStep === 1
                                          ? "Continuar a revisión"
                                          : "Continuar"}
                                </Button>
                            </div>
                        </footer>
                    )}
                </section>
            </div>
        </FormProvider>
    );
};

export default CreateMyLands;
