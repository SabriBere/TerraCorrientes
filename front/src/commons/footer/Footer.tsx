import Image from "next/image";
import Reveal from "@/commons/scroll/Reveal";

type FooterProps = {
    compact?: boolean;
};

const Footer = ({ compact = false }: FooterProps) => {
    return (
        <footer
            className={[
                "relative flex items-center justify-center px-6",
                compact
                    ? "min-h-[120px] pt-[24px] pb-[36px] max-mobile:min-h-[100px] max-mobile:px-[18px] max-mobile:pt-[20px] max-mobile:pb-[28px]"
                    : "min-h-[190px] pt-10 pb-[72px] max-mobile:min-h-40 max-mobile:px-[18px] max-mobile:pt-7 max-mobile:pb-[50px]",
            ].join(" ")}
        >
            <Reveal variant="up" className="relative z-[1]">
                <div className="flex flex-col items-center gap-2 text-center text-sm text-soft max-mobile:gap-1.5 max-mobile:text-xs">
                    <span>© {new Date().getFullYear()} TerraCorrientes</span>
                    <span>
                        Análisis territorial preliminar · Datos públicos del IGN
                        e INTA
                    </span>
                </div>
            </Reveal>

            <Reveal
                variant="up"
                delay={150}
                className="pointer-events-none absolute inset-x-0 bottom-0"
            >
                <Image
                    className="h-auto w-full max-mobile:translate-y-[8px]"
                    src="/illustrations/terracorrientes-marca-de-agua.svg"
                    alt=""
                    width={1440}
                    height={200}
                    sizes="100vw"
                    unoptimized
                />
            </Reveal>
        </footer>
    );
};

export default Footer;
