import WavesLoader from "@/commons/skeletons/WavesLoader";
import Skeleton from "./Skeleton";
import { DevSkeletonContainer } from "./SkeletonContainers";

const rows = [
    ["55%", "35%"],
    ["70%", "30%"],
    ["45%", "40%"],
] as const;

export default function TerrainListSkeleton() {
    return (
        <DevSkeletonContainer
            role="status"
            aria-busy="true"
            className="flex flex-col gap-[14px]"
        >
            <span className="sr-only">Cargando tus terrenos</span>
            <header className="flex items-center justify-between gap-[16px]">
                <Skeleton width={120} height={18} radius={8} />
                <Skeleton width={70} height={12} radius={8} />
            </header>

            <div className="relative grid h-[220px] place-items-center overflow-hidden rounded-[16px] bg-[radial-gradient(60%_70%_at_50%_50%,var(--tc-sk-map-center),var(--tc-sk-map-edge))]">
                <Skeleton
                    width="100%"
                    height="100%"
                    radius={16}
                    className="absolute inset-0 !bg-transparent"
                />
                <WavesLoader
                    size={44}
                    mode="draw"
                    background={false}
                    className="relative z-[1]"
                />
            </div>

            <div className="flex flex-col gap-[2px]">
                {rows.map(([titleWidth, detailWidth]) => (
                    <div
                        key={`${titleWidth}-${detailWidth}`}
                        className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-[12px] py-[6px]"
                    >
                        <Skeleton width={44} height={44} radius={10} />
                        <span className="flex min-w-0 flex-col gap-[7px]">
                            <Skeleton
                                width={titleWidth}
                                height={13}
                                radius={7}
                            />
                            <Skeleton
                                width={detailWidth}
                                height={10}
                                radius={7}
                            />
                        </span>
                        <Skeleton width={84} height={22} radius="999px" />
                    </div>
                ))}
            </div>
        </DevSkeletonContainer>
    );
}
