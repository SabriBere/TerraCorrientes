import Skeleton from "@/commons/skeletons/Skeleton";
import { GlassSkeletonContainer } from "@/commons/skeletons/SkeletonContainers";

export default function TerrainDetailLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            className="px-[clamp(20px,4vw,52px)] py-[clamp(24px,4vw,48px)]"
        >
            <span className="sr-only">Cargando detalle del terreno</span>

            <div className="mb-6">
                <Skeleton width={160} height={14} radius={8} />
            </div>

            <header className="mb-8 flex flex-col gap-3">
                <Skeleton width={120} height={12} radius={8} />
                <Skeleton width="45%" height={34} radius={10} />
                <Skeleton width="35%" height={16} radius={8} />
            </header>

            <div className="mb-6 flex gap-3">
                <Skeleton width={110} height={38} radius={999} />
                <Skeleton width={110} height={38} radius={999} />
            </div>

            <section className="mb-8 grid gap-4 tablet:grid-cols-3">
                {[0, 1, 2].map((item) => (
                    <GlassSkeletonContainer
                        key={item}
                        className="flex flex-col gap-3 rounded-[20px] p-5"
                    >
                        <Skeleton width="45%" height={12} radius={8} />
                        <Skeleton width="60%" height={28} radius={10} />
                    </GlassSkeletonContainer>
                ))}
            </section>

            <section className="grid gap-4 tablet:grid-cols-2">
                {[0, 1].map((item) => (
                    <GlassSkeletonContainer
                        key={item}
                        className="flex flex-col gap-3 rounded-[20px] p-6"
                    >
                        <Skeleton width="40%" height={20} radius={8} />
                        <Skeleton width="85%" height={14} radius={8} />
                        <Skeleton width="65%" height={14} radius={8} />
                    </GlassSkeletonContainer>
                ))}
            </section>
        </main>
    );
}