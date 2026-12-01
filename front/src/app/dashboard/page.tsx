import type { Metadata } from "next";
import DashboardHero from "@/components/dashboard/DashboardHero";
import DashboardStats from "@/components/dashboard/DashboardStats";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = { title: "Panel · TerraCorrientes" };

export default function Dashboard() {
    return (
        <>
            <DashboardHero />
            <DashboardStats />
            <DashboardOverview />
        </>
    );
}
