import Skeleton from "./Skeleton";
import { DevSkeletonContainer } from "./SkeletonContainers";

export default function StepCardSkeleton() {
    return (
        <DevSkeletonContainer
            role="status"
            aria-busy="true"
            className="flex min-h-[240px] flex-col gap-[14px]"
        >
            <span className="sr-only">Cargando paso</span>
            <span className="flex justify-end">
                <Skeleton width={84} height={22} radius="999px" />
            </span>
            <Skeleton width="55%" height={24} radius={10} />
            <span className="flex flex-col gap-[8px]">
                <Skeleton width="100%" height={12} radius={8} />
                <Skeleton width="92%" height={12} radius={8} />
                <Skeleton width="60%" height={12} radius={8} />
            </span>
            <span className="mt-auto">
                <Skeleton width={110} height={12} radius={8} />
            </span>
        </DevSkeletonContainer>
    );
}
