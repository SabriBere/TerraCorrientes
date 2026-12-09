"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Info } from "@/styles/icons";
import Dropdowns from "@/commons/dropdowns/Dropdowns";
import Input from "@/commons/inputs/Input";
import InputNumber from "@/commons/inputs/InputNumber";
import type { LandFormValues } from "@/commons/forms/CreateMyLands/landForm";

const LocationStep = () => {
    const {
        register,
        control,
        formState: { errors },
    } = useFormContext<LandFormValues>();
    const landName = useWatch({ control, name: "landName" });

    return (
        <>
            <h3 className="text-[clamp(20px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.04em] text-text-strong">
                Primero, contanos{" "}
                <span className="font-serif font-normal tracking-normal text-lime italic">
                    dónde está.
                </span>
            </h3>
            <p className="mt-[10px] text-[clamp(11px,1.5vw,18px)] leading-[1.4] text-text-muted">
                Identificá tu terreno con la información que tengas disponible.
            </p>

            <Input
                id="land-name"
                type="text"
                label="Nombre del terreno"
                placeholder="Ej.: Campo El Ceibo"
                {...register("landName", {
                    required: "Ingresá un nombre para el terreno.",
                    validate: (value) =>
                        value.trim().length > 0 ||
                        "Ingresá un nombre para el terreno.",
                })}
                maxLength={60}
                required
                error={errors.landName?.message}
                labelEnd={`${landName.length}/60`}
                containerClassName="mt-[28px] max-w-none"
                autoComplete="off"
            />

            <div className="mt-[24px] grid gap-[24px] tablet:grid-cols-2">
                <Dropdowns
                    id="department"
                    {...register("department", {
                        required:
                            "Elegí el departamento donde está el terreno.",
                    })}
                    label="Departamento"
                    placeholder="Elegí un departamento"
                    error={errors.department?.message}
                    required
                />

                <InputNumber
                    id="area-hectares"
                    {...register("areaHectares", {
                        validate: (value) =>
                            value === "" ||
                            Number(value) >= 1 ||
                            "La superficie debe ser de al menos 1 ha.",
                    })}
                    label="Superficie aproximada"
                    placeholder="1"
                    min={1}
                    suffix="ha"
                    optional
                    error={errors.areaHectares?.message}
                />
            </div>

            <div className="mt-[24px] grid gap-[24px] tablet:grid-cols-2">
                <InputNumber
                    id="latitude"
                    {...register("latitude", {
                        required: "Ingresá la latitud del terreno.",
                        validate: (value) => {
                            const latitude = Number(value);
                            return (
                                (Number.isFinite(latitude) &&
                                    latitude >= -90 &&
                                    latitude <= 90) ||
                                "La latitud debe estar entre -90 y 90."
                            );
                        },
                    })}
                    label="Latitud"
                    placeholder="Ej.: -27.4698"
                    min={-90}
                    max={90}
                    step="any"
                    required
                    error={errors.latitude?.message}
                />

                <InputNumber
                    id="longitude"
                    {...register("longitude", {
                        required: "Ingresá la longitud del terreno.",
                        validate: (value) => {
                            const longitude = Number(value);
                            return (
                                (Number.isFinite(longitude) &&
                                    longitude >= -180 &&
                                    longitude <= 180) ||
                                "La longitud debe estar entre -180 y 180."
                            );
                        },
                    })}
                    label="Longitud"
                    placeholder="Ej.: -58.8306"
                    min={-180}
                    max={180}
                    step="any"
                    required
                    error={errors.longitude?.message}
                />
            </div>

            <div
                role="note"
                className="mt-[16px] flex items-start gap-[12px] rounded-[16px] border border-line-strong bg-surface px-[16px] py-[14px] text-[13px] leading-[1.5] text-text-muted"
            >
                <span className="mt-[1px] shrink-0 text-water">
                    <Info width={20} height={20} />
                </span>
                <p>
                    La cobertura actual comprende la Ciudad de Corrientes y sus
                    alrededores: latitud entre -27.75 y -27.38, y longitud entre
                    -58.90 y -58.55. Ejemplo dentro de cobertura: latitud
                    -27.4698 y longitud -58.8306.
                </p>
            </div>

            <Input
                id="location-reference"
                {...register("locationReference")}
                type="text"
                label="Localidad o referencia cercana"
                placeholder="Ej.: A 20 km de Mercedes"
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
                    La superficie y la ubicación son datos que declarás vos.
                    TerraCorrientes no los verifica.
                </p>
            </div>
        </>
    );
};

export default LocationStep;
