import type { Metadata } from "next";
import DashboardHero from "@/components/dashboard/panel/DashboardHero";
import DashboardStats from "@/components/dashboard/panel/DashboardStats";

export const metadata: Metadata = { title: "Panel · TerraCorrientes" };

export default function Dashboard() {
    return (
        <>
            <DashboardHero />
            <DashboardStats />
        </>
    );
}
