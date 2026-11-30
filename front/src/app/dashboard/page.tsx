import type { Metadata } from "next";
import DashboardHero from "@/components/dashboard/panel/DashboardHero";

export const metadata: Metadata = { title: "Panel · TerraCorrientes" };

export default function Dashboard() {
    return <DashboardHero />;
}
