import { Suspense, type ReactNode } from "react";
import ParcelsHero from "@/components/parcels/ParcelsHero";

const ParcelsListLayout = ({ children }: { children: ReactNode }) => (
    <main className="min-h-svh">
        <Suspense fallback={null}>
            <ParcelsHero />
            {children}
        </Suspense>
    </main>
);

export default ParcelsListLayout;
