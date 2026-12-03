import type { Metadata } from "next";
import { Suspense } from "react";
import ParcelsHero from "@/components/parcels/ParcelsHero";
import ParcelsList from "@/components/parcels/ParcelsList";

export const metadata: Metadata = { title: "Mis terrenos · TerraCorrientes" };

export default function TerrainsPage() {
    return (
        <main className="min-h-svh">
            <Suspense fallback={null}>
                <ParcelsHero />
                <ParcelsList />
            </Suspense>
        </main>
    );
}
