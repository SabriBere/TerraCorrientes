import type { ReactNode } from "react";
import DashboardHero from "@/components/dashboard/DashboardHero";
import DashboardStats from "@/components/dashboard/DashboardStats";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

type DashboardHomeLayoutProps = {
    children: ReactNode;
};

export default function DashboardHomeLayout({
    children,
}: DashboardHomeLayoutProps) {
    return (
        <>
            <DashboardHero />
            <DashboardStats />
            <DashboardOverview>
                {children}
            </DashboardOverview>
        </>
    );
}
