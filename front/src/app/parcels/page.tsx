import type { Metadata } from "next";
import ParcelsHero from "@/components/parcels/ParcelsHero";

export const metadata: Metadata = { title: "Mis terrenos · TerraCorrientes" };

export default function TerrainsPage() {
    return (
        <main className="min-h-svh">
            <ParcelsHero />
        </main>
    );
}
