"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Download } from "@/styles/icons";
import Button from "@/commons/buttons/Button";
import { toast } from "@/commons/toast/Toast";
import type { ParcelDetail } from "@/services/parcel.service";
import CreateMyLands from "@/commons/forms/CreateMyLands/CreateMyLands";

type TerrainDetailActionsProps = {
    parcel: ParcelDetail;
};

export default function TerrainDetailActions({
    parcel,
}: TerrainDetailActionsProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleDownloadReport = async () => {
        if (isDownloading) return;
        setIsDownloading(true);

        try {
            const response = await fetch(
                `/api/parcels/${encodeURIComponent(parcel.id)}/report`
            );

            if (!response.ok) {
                const data = (await response.json().catch(() => null)) as {
                    message?: string;
                } | null;
                toast.error({
                    title: "No pudimos descargar el reporte",
                    message:
                        data?.message ??
                        "Ocurrió un error al generar el PDF. Intentá nuevamente.",
                });
                return;
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `reporte-${parcel.name
                .trim()
                .toLowerCase()
                .replace(/\s+/g, "-")}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            toast.error({
                title: "No pudimos descargar el reporte",
                message:
                    "No pudimos conectarnos con el servidor. Intentá nuevamente.",
            });
        } finally {
            setIsDownloading(false);
        }
    };

    const handleOpenModal = () => {
        setErrorMessage(null);
        setIsConfirmOpen(true);
    };

    const handleCloseModal = () => {
        if (isDeleting) return;
        setIsConfirmOpen(false);
        setErrorMessage(null);
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        setErrorMessage(null);

        try {
            const response = await fetch(
                `/api/parcels/${encodeURIComponent(parcel.id)}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                const data = (await response.json().catch(() => null)) as {
                    message?: string;
                } | null;
                const message =
                    data?.message ?? "No pudimos eliminar el terreno.";
                setErrorMessage(message);
                toast.error({
                    title: "No pudimos eliminar el terreno",
                    message,
                });
                setIsDeleting(false);
                return;
            }

            await queryClient.invalidateQueries({ queryKey: ["parcels"] });
            toast.success({
                title: "Terreno eliminado",
                message: `Terreno "${parcel.name}" eliminado.`,
            });
            setIsConfirmOpen(false);
            router.push("/parcels");
            router.refresh();
        } catch {
            const message =
                "No pudimos conectarnos con el servidor. Intentá nuevamente.";
            setErrorMessage(message);
            toast.error({
                title: "No pudimos eliminar el terreno",
                message,
            });
            setIsDeleting(false);
        }
    };

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    onClick={() => void handleDownloadReport()}
                    disabled={isDownloading}
                    icon={
                        <span className="grid size-[22px] place-items-center rounded-[7px] bg-ink text-lime [&_svg]:size-[14px]">
                            <Download strokeWidth={2.2} />
                        </span>
                    }
                    className="px-4 py-2 text-sm"
                >
                    {isDownloading ? "Descargando..." : "Descargar PDF"}
                </Button>
                <button
                    type="button"
                    onClick={() => setIsEditOpen(true)}
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-text-strong transition-colors hover:border-lime/50 hover:bg-lime/10 hover:text-lime"
                >
                    Editar
                </button>
                <button
                    type="button"
                    onClick={handleOpenModal}
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-text-strong transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
                >
                    Eliminar
                </button>
            </div>

            <CreateMyLands
                parcel={parcel}
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
            />

            {isConfirmOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-parcel-title"
                    onClick={handleCloseModal}
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 50,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "rgba(0, 0, 0, 0.75)",
                        backdropFilter: "blur(4px)",
                        padding: "16px",
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: "100%",
                            maxWidth: "440px",
                            borderRadius: "16px",
                            border: "1px solid rgba(255, 255, 255, 0.12)",
                            backgroundColor: "#121612",
                            padding: "24px",
                            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
                        }}
                    >
                        <span
                            className="font-mono text-[10px] uppercase tracking-[1.2px]"
                            style={{ color: "#f87171" }}
                        >
                            Confirmar eliminación
                        </span>
                        <h2
                            id="delete-parcel-title"
                            className="mt-2 text-xl font-bold text-text-strong"
                        >
                            ¿Eliminar &ldquo;{parcel.name}&rdquo;?
                        </h2>
                        <p className="mt-2 text-sm text-text">
                            Esta acción no se puede deshacer. Se eliminarán el
                            terreno y sus evaluaciones asociadas.
                        </p>

                        {errorMessage && (
                            <p
                                className="mt-4 rounded-lg px-3 py-2 text-sm"
                                style={{
                                    border: "1px solid rgba(239, 68, 68, 0.35)",
                                    backgroundColor: "rgba(239, 68, 68, 0.12)",
                                    color: "#fca5a5",
                                }}
                            >
                                {errorMessage}
                            </p>
                        )}

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                disabled={isDeleting}
                                className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-text-strong transition-colors hover:bg-white/5 disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={() => void handleConfirmDelete()}
                                disabled={isDeleting}
                                className="rounded-full px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                style={{
                                    backgroundColor: "#dc2626",
                                    color: "#ffffff",
                                }}
                            >
                                {isDeleting
                                    ? "Eliminando..."
                                    : "Eliminar terreno"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}