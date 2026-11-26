import Skeleton from "./Skeleton";
import { GlassSkeletonContainer } from "./SkeletonContainers";

const labelWidths = ["60%", "70%", "55%", "65%"];
const numberWidths = ["40%", "30%", "35%", "25%"];

export default function StatCardSkeleton() {
    return (
        <section
            role="status"
            aria-busy="true"
            className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-[12px]"
        >
            <span className="sr-only">Cargando resumen del panel</span>
            {labelWidths.map((width, index) => (
                <GlassSkeletonContainer
                    key={width}
                    className="flex flex-col gap-[12px] rounded-[20px] p-[18px]"
                >
                    <Skeleton width={width} height={12} radius={8} />
                    <Skeleton
                        width={numberWidths[index]}
                        height={28}
                        radius={10}
                    />
                </GlassSkeletonContainer>
            ))}
        </section>
    );
}
