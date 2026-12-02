import type { ReactNode } from "react";
import DashboardLayout from "@/app/dashboard/layout";

const ParcelsLayout = ({ children }: { children: ReactNode }) => (
    <DashboardLayout>{children}</DashboardLayout>
);

export default ParcelsLayout;
