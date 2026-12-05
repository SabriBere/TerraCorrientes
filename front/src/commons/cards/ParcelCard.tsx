import Link from "next/link";
import type { ParcelListItem } from "@/services/parcel.service";

const hasAssessment = (parcel: ParcelListItem) =>
    parcel.dominantSoilSymbol !== "N/D" &&
    parcel.dominantSoilName !== "No evaluado";

const getPendingDataCount = (parcel: ParcelListItem) =>
    [
        !parcel.cadastralId,
        !Number.isFinite(parcel.latitude) || !Number.isFinite(parcel.longitude),
        !Number.isFinite(parcel.areaHectares) || parcel.areaHectares <= 0,
    ].filter(Boolean).length;

const formatCoordinate = (value: number) =>
    new Intl.NumberFormat("es-AR", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
    }).format(value);

const formatArea = (value: number) =>
    new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(value);

const ParcelCard = ({ parcel }: { parcel: ParcelListItem }) => {
    const pendingDataCount = getPendingDataCount(parcel);
    const evaluated = hasAssessment(parcel);

    return (
        <Link
            href={`/parcels/${parcel.id}`}
            className="group grid min-h-[300px] min-w-0 grid-rows-[170px_minmax(130px,auto)] overflow-hidden rounded-[22px] border border-line-strong bg-surface no-underline transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-sage hover:shadow-[0_22px_48px_color-mix(in_srgb,var(--tc-night)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
            <div className="relative flex min-h-[170px] flex-col items-center justify-center gap-[8px] bg-[radial-gradient(circle_at_50%_0%,color-mix(in_srgb,var(--tc-sage)_10%,transparent),transparent_62%),var(--tc-deep)] px-[16px] py-[24px] text-center">
                <span className="absolute top-[14px] left-[14px] rounded-full border border-sage/55 bg-app/55 px-[11px] py-[6px] text-[11px] font-semibold text-text-strong backdrop-blur-sm">
                    Datos declarados
                </span>
                <span className="mt-[24px] font-mono text-[10px] tracking-[0.16em] text-text-muted uppercase">
                    Ubicación registrada
                </span>
                <strong className="text-[14px] font-semibold text-text-muted">
                    {formatCoordinate(parcel.latitude)},{" "}
                    {formatCoordinate(parcel.longitude)}
                </strong>
            </div>

            <div className="flex min-h-[130px] min-w-0 flex-col overflow-hidden px-[18px] py-[16px]">
                <h2 className="truncate text-[18px] font-semibold tracking-[-0.025em] text-text-strong">
                    {parcel.name}
                </h2>
                <p className="mt-[5px] truncate text-[13px] text-text-muted">
                    {formatArea(parcel.areaHectares)} ha ·{" "}
                    {parcel.dominantSoilName}
                </p>

                <div className="mt-auto flex flex-wrap gap-[6px] pt-[12px]">
                    <span
                        className={`rounded-full border px-[10px] py-[5px] text-[11px] font-semibold ${
                            pendingDataCount
                                ? "border-earth text-straw"
                                : "border-sage/55 text-sprout"
                        }`}
                    >
                        {pendingDataCount
                            ? `${pendingDataCount} ${pendingDataCount === 1 ? "dato pendiente" : "datos pendientes"}`
                            : "Datos completos"}
                    </span>
                    <span className="rounded-full border border-line-strong px-[10px] py-[5px] text-[11px] font-semibold text-text-muted">
                        {evaluated ? "Evaluado" : "Sin evaluar"}
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default ParcelCard;
