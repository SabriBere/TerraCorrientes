import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Análisis e historial · TerraCorrientes" };

export default function AnalysisPage() {
    return (
        <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)] pt-[clamp(20px,3vw,40px)] pb-[80px]">
            <PageHeader title="Análisis e historial" subtitle="Consultá tus evaluaciones y la actividad reciente." />
        </main>
    );
}
