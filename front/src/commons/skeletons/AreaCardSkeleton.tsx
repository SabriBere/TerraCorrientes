import Skeleton from "./Skeleton";
import { GlassSkeletonContainer } from "./SkeletonContainers";

export default function AreaCardSkeleton() {
    return (
        <GlassSkeletonContainer
            role="status"
            aria-busy="true"
            className="flex flex-col gap-[10px] rounded-[20px] p-[16px]"
        >
            <span className="sr-only">Cargando ficha de área</span>
            <span className="flex items-center justify-between gap-[16px]">
                <Skeleton width={90} height={10} radius={7} />
                <Skeleton width={50} height={10} radius={7} />
            </span>
            <Skeleton width="60%" height={20} radius={8} />
            <Skeleton width="80%" height={12} radius={8} />
            <span className="grid grid-cols-2 gap-[10px] pt-[6px]">
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton
                        key={index}
                        width="100%"
                        height={46}
                        radius={12}
                    />
                ))}
            </span>
        </GlassSkeletonContainer>
    );
}
