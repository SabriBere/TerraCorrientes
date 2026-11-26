import Skeleton from "./Skeleton";
import {
    DevSkeletonContainer,
    GlassSkeletonContainer,
} from "./SkeletonContainers";

const evaluations = [
    ["60%", "35%"],
    ["48%", "35%"],
] as const;
const activityWidths = ["80%", "65%", "72%"];

export default function EvaluationListSkeleton() {
    return (
        <DevSkeletonContainer
            role="status"
            aria-busy="true"
            className="flex flex-col gap-[12px]"
        >
            <span className="sr-only">Cargando evaluaciones y actividad</span>
            <header className="flex items-center justify-between gap-[16px]">
                <Skeleton width={170} height={18} radius={8} />
                <Skeleton width={70} height={12} radius={8} />
            </header>

            {evaluations.map(([titleWidth, detailWidth]) => (
                <GlassSkeletonContainer
                    key={titleWidth}
                    className="flex items-center justify-between gap-[12px] rounded-[16px] p-[14px]"
                >
                    <span className="flex min-w-0 flex-1 flex-col gap-[7px]">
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
                    <Skeleton width={76} height={22} radius="999px" />
                </GlassSkeletonContainer>
            ))}

            <div className="flex flex-col gap-[12px] pt-[6px]">
                {activityWidths.map((width) => (
                    <div
                        key={width}
                        className="grid grid-cols-[28px_minmax(0,1fr)_54px] items-center gap-[10px]"
                    >
                        <Skeleton width={28} height={28} radius={9} />
                        <Skeleton width={width} height={12} radius={7} />
                        <Skeleton width={54} height={10} radius={7} />
                    </div>
                ))}
            </div>
        </DevSkeletonContainer>
    );
}
