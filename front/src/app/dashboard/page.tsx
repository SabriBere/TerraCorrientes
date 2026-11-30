import type { Metadata } from "next";
import DashboardHero from "@/components/dashboard/DashboardHero";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DashboardStats from "@/components/dashboard/DashboardStats";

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
