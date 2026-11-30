import type { Metadata } from "next";
import DashboardContent from "@/components/dashboard/DashboardContent";

export const metadata: Metadata = { title: "Panel · TerraCorrientes" };

export default function Dashboard() {
    return <DashboardContent />;
}
