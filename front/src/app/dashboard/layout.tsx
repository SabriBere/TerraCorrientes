import type { ReactNode } from "react";
import packageJson from "../../../package.json";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getHealth } from "@/services/helth.service";

const getApiVersion = async () => {
    try {
        const health = await getHealth(AbortSignal.timeout(3_000));
        return health.version;
    } catch {
        return null;
    }
};

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
    const apiVersion = await getApiVersion();

    return (
        <DashboardShell
            frontVersion={packageJson.version}
            apiVersion={apiVersion}
        >
            {children}
        </DashboardShell>
    );
};

export default DashboardLayout;
