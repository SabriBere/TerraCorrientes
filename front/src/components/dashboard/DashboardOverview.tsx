import type { ReactNode } from "react";
import Link from "next/link";
import EmptyState from "@/commons/states/EmptyState";
import { ArrowRight, Clock, MapFolded, Parcel, Target } from "@/styles/icons";

type TerrainSummary = {
    id: string;
    name: string;
    details: string;
    pendingData?: number;
};

type ActivitySummary = {
    id: string;
    description: string;
    date: string;
};

type DashboardOverviewProps = {
    terrains?: TerrainSummary[];
    activities?: ActivitySummary[];
    hasEvaluations?: boolean;
};

type OverviewPanelProps = {
    title: string;
    href: string;
    actionLabel?: string;
    className?: string;
    children: ReactNode;
};

const panelClasses = [
    "rounded-[28px] border border-neutral-white/20",
    "bg-[radial-gradient(130%_75%_at_50%_-18%,color-mix(in_srgb,var(--tc-sage)_45%,transparent)_0%,color-mix(in_srgb,var(--tc-sage)_8%,transparent)_45%,transparent_68%),linear-gradient(180deg,var(--tc-sk-dev-top)_0%,var(--tc-sk-dev-middle)_62%,var(--tc-sk-dev-bottom)_100%)]",
    "p-[22px] backdrop-blur-[16px]",
    "shadow-[0_0_0_6px_var(--tc-sk-dev-ring),0_0_0_7px_var(--tc-sk-dev-ring-line),inset_0_1px_0_var(--tc-avatar-inset),inset_0_-1px_0_var(--tc-nav-control-bg),0_34px_80px_var(--tc-sk-dev-shadow)]",
    "transition-[translate,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(.2,.7,.2,1)]",
    "hover:-translate-y-[6px] hover:border-neutral-white/30 hover:shadow-[0_0_0_6px_var(--tc-sidebar-icon-hover-bg),0_0_0_7px_var(--tc-sidebar-icon-active-glow),0_0_40px_-6px_var(--tc-sidebar-icon-active-glow),inset_0_1px_0_var(--tc-avatar-inset),0_44px_90px_var(--tc-nav-dashboard-shadow)]",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
].join(" ");

const OverviewPanel = ({
    title,
    href,
    actionLabel = "Ver todas",
    className = "",
    children,
}: OverviewPanelProps) => (
    <article className={`${panelClasses} ${className}`}>
        <header className="mb-[16px] flex items-center justify-between gap-[16px]">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-text-strong">
                {title}
            </h2>
            <Link
                href={href}
                className="inline-flex shrink-0 items-center gap-[5px] text-[12px] font-semibold text-sprout no-underline transition-colors hover:text-lime focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
            >
                {actionLabel}
                <ArrowRight width={14} height={14} aria-hidden="true" />
            </Link>
        </header>
        {children}
    </article>
);

const DashboardOverview = ({
    terrains = [],
    activities = [],
    hasEvaluations = false,
}: DashboardOverviewProps) => {
    return (
        <section
            aria-label="Actividad del panel"
            className="grid gap-[18px] px-[clamp(20px,4vw,52px)] pb-[clamp(40px,6vw,72px)] laptop:grid-cols-2"
        >
            {terrains.length ? (
                <OverviewPanel
                    title="Mis terrenos"
                    href="/dashboard/terrenos"
                    className="min-h-[236px] laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
                >
                    <ul className="divide-y divide-line">
                        {terrains.slice(0, 3).map((terrain) => (
                            <li
                                key={terrain.id}
                                className="flex items-center gap-[12px] py-[11px] first:pt-0 last:pb-0"
                            >
                                <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] border border-line bg-surface-sunken text-sage">
                                    <Parcel width={20} height={20} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <strong className="block truncate text-[14px] text-text-strong">
                                        {terrain.name}
                                    </strong>
                                    <small className="block truncate text-[12px] text-text-muted">
                                        {terrain.details}
                                    </small>
                                </span>
                                {!!terrain.pendingData && (
                                    <span className="shrink-0 rounded-full border border-user-line bg-user-bg px-[10px] py-[5px] text-[10px] font-semibold text-user-fg">
                                        {terrain.pendingData} datos pendientes
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </OverviewPanel>
            ) : (
                <EmptyState
                    eyebrow="Mis terrenos"
                    icon={
                        <MapFolded
                            color="var(--tc-gold)"
                            width={40}
                            height={40}
                            strokeWidth={1.5}
                        />
                    }
                    title="Todavía no registraste terrenos"
                    description="Marcá la ubicación en el mapa y cargá lo que sabés del terreno para empezar."
                    tone="amber"
                    actions={[
                        {
                            label: "Registrar terreno",
                            href: "/dashboard/terrenos/nuevo",
                            variant: "primary",
                        },
                    ]}
                    className="laptop:col-start-1 laptop:row-start-1 laptop:row-span-2"
                />
            )}

            {hasEvaluations ? (
                <OverviewPanel
                    title="Evaluaciones recientes"
                    href="/dashboard/analisis"
                    className="min-h-[164px] laptop:col-start-2 laptop:row-start-1"
                >
                    <p className="text-[13px] text-text-muted">
                        Tus evaluaciones más recientes aparecerán acá.
                    </p>
                </OverviewPanel>
            ) : (
                <EmptyState
                    eyebrow="Evaluación de un terreno"
                    icon={
                        <Target
                            color="var(--tc-sage)"
                            width={40}
                            height={40}
                            strokeWidth={1.5}
                        />
                    }
                    title="Este terreno todavía no tiene evaluación"
                    description="Se genera con la ubicación y los datos que cargaste. Podés hacerla ahora y repetirla después."
                    className="laptop:col-start-2 laptop:row-start-1"
                />
            )}

            {activities.length ? (
                <OverviewPanel
                    title="Actividad reciente"
                    href="/dashboard/analisis"
                    actionLabel="Historial"
                    className="min-h-[182px] laptop:col-start-2 laptop:row-start-2"
                >
                    <ul className="divide-y divide-line">
                        {activities.slice(0, 3).map((activity) => (
                            <li
                                key={activity.id}
                                className="flex items-center gap-[10px] py-[10px] first:pt-0 last:pb-0"
                            >
                                <span className="grid size-[32px] shrink-0 place-items-center rounded-[10px] border border-line bg-raised text-sage">
                                    <Parcel width={15} height={15} />
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[12px] text-text">
                                    {activity.description}
                                </span>
                                <time className="shrink-0 text-[11px] text-soft">
                                    {activity.date}
                                </time>
                            </li>
                        ))}
                    </ul>
                </OverviewPanel>
            ) : (
                <EmptyState
                    eyebrow="Historial"
                    icon={
                        <Clock
                            color="var(--tc-sage)"
                            width={40}
                            height={40}
                            strokeWidth={1.5}
                        />
                    }
                    title="Sin actividad todavía"
                    description="Acá vas a ver los terrenos que registres y las evaluaciones que generes, ordenados por fecha."
                    className="laptop:col-start-2 laptop:row-start-2"
                />
            )}
        </section>
    );
};

export default DashboardOverview;
