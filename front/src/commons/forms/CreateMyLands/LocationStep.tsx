"use client";

import { Info } from "@/styles/icons";
import Dropdowns from "@/commons/dropdowns/Dropdowns";
import Input from "@/commons/inputs/Input";
import InputNumber from "@/commons/inputs/InputNumber";

type LocationStepProps = {
    landName: string;
    landNameTouched: boolean;
    department: string;
    departmentTouched: boolean;
    areaHectares: string;
    areaIsInvalid: boolean;
    locationReference: string;
    onLandNameChange: (value: string) => void;
    onDepartmentChange: (value: string) => void;
    onDepartmentBlur: () => void;
    onAreaHectaresChange: (value: string) => void;
    onLocationReferenceChange: (value: string) => void;
};

const LocationStep = ({
    landName,
    landNameTouched,
    department,
    departmentTouched,
    areaHectares,
    areaIsInvalid,
    locationReference,
    onLandNameChange,
    onDepartmentChange,
    onDepartmentBlur,
    onAreaHectaresChange,
    onLocationReferenceChange,
}: LocationStepProps) => (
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
            name="name"
            type="text"
            label="Nombre del terreno"
            placeholder="Ej.: Campo El Ceibo"
            value={landName}
            onChange={(event) => onLandNameChange(event.target.value)}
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
                onChange={(event) => onDepartmentChange(event.target.value)}
                onBlur={onDepartmentBlur}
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
                onChange={(event) => onAreaHectaresChange(event.target.value)}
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
            onChange={(event) => onLocationReferenceChange(event.target.value)}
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

export default LocationStep;
