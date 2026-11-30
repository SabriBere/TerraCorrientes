import EvaluationListSkeleton from "@/commons/skeletons/EvaluationListSkeleton";
import Skeleton from "@/commons/skeletons/Skeleton";
import StatCardSkeleton from "@/commons/skeletons/StatCardSkeleton";
import TerrainListSkeleton from "@/commons/skeletons/TerrainListSkeleton";

const DashboardSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Cargando panel">
        <section className="grid w-full gap-[28px] px-[clamp(20px,4vw,52px)] py-[clamp(32px,5vw,54px)] desktop:grid-cols-[minmax(0,1fr)_auto] desktop:items-end">
            <span className="flex min-w-0 flex-col gap-[16px]">
                <Skeleton width={260} height={12} radius={7} />
                <Skeleton width="min(100%, 520px)" height={50} radius={14} />
                <Skeleton width={340} height={17} radius={8} />
            </span>

            <span className="grid gap-[12px] mobile:grid-cols-2 tablet:flex tablet:flex-wrap">
                <Skeleton
                    width={210}
                    height={54}
                    radius="999px"
                    className="max-w-full"
                />
                <Skeleton
                    width={185}
                    height={54}
                    radius="999px"
                    className="max-w-full"
                />
                <Skeleton
                    width={195}
                    height={54}
                    radius="999px"
                    className="max-w-full"
                />
            </span>
        </section>

        <section className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]">
            <StatCardSkeleton />
        </section>

        <section className="grid gap-[18px] px-[clamp(20px,4vw,52px)] pb-[clamp(40px,6vw,72px)] laptop:grid-cols-2">
            <TerrainListSkeleton />
            <EvaluationListSkeleton />
        </section>
    </div>
);

export default DashboardSkeleton;
