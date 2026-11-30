"use client";

import useSession from "@/hooks/useSession";
import DashboardHero from "./DashboardHero";
import DashboardOverview from "./DashboardOverview";
import DashboardSkeleton from "./DashboardSkeleton";
import DashboardStats from "./DashboardStats";

const DashboardContent = () => {
    const { isLoading } = useSession();

    if (isLoading) return <DashboardSkeleton />;

    return (
        <>
            <DashboardHero />
            <DashboardStats />
            <DashboardOverview />
        </>
    );
};

export default DashboardContent;
