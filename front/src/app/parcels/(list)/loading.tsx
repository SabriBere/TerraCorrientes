import ParcelCardsSkeleton from "@/commons/skeletons/ParcelCardsSkeleton";

const ParcelsLoading = () => (
    <section
        aria-label="Cargando listado de terrenos"
        className="px-[clamp(20px,4vw,52px)] pb-[clamp(32px,5vw,54px)]"
    >
        <ParcelCardsSkeleton />
    </section>
);

export default ParcelsLoading;
