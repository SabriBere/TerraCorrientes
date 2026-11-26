import type { Metadata } from "next";
import Button from "@/commons/buttons/Button";
import PageHeader from "@/components/dashboard/PageHeader";
import { Plus } from "@/styles/icons";

export const metadata: Metadata = { title: "Mis terrenos · TerraCorrientes" };

export default function TerrainsPage() {
    return (
        <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3vw,40px)] pt-[clamp(20px,3vw,40px)] pb-[80px]">
            <PageHeader
                title="Mis terrenos"
                subtitle="Administrá los terrenos registrados en tu cuenta."
                actions={<Button href="/dashboard/terrenos/nuevo" size="sm" icon={<Plus />}>Nuevo terreno</Button>}
            />
        </main>
    );
}
