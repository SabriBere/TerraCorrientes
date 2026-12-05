import Skeleton from "./Skeleton";

const ParcelCardsSkeleton = () => (
    <div
        className="grid gap-[16px] tablet:grid-cols-2 desktop:grid-cols-3"
        role="status"
        aria-label="Cargando terrenos"
    >
        {[0, 1, 2].map((item) => (
            <div
                key={item}
                className="grid min-h-[300px] min-w-0 grid-rows-[170px_minmax(130px,auto)] overflow-hidden rounded-[22px] border border-line-strong bg-surface"
            >
                <div className="grid min-h-[170px] place-items-center bg-deep px-[18px]">
                    <Skeleton width="55%" height={22} radius={8} />
                </div>
                <div className="flex flex-col gap-[8px] px-[18px] py-[16px]">
                    <Skeleton width="45%" height={24} radius={8} />
                    <Skeleton width="65%" height={18} radius={8} />
                    <div className="mt-[8px] flex gap-[8px]">
                        <Skeleton width={130} height={32} radius="999px" />
                        <Skeleton width={100} height={32} radius="999px" />
                    </div>
                </div>
            </div>
        ))}
    </div>
);

export default ParcelCardsSkeleton;
