import { ArrowRight } from "@/styles/icons";
import HeroTiles from "@/ilustrations/HeroBackground/HeroBackground";
import HeroMap from "@/ilustrations/HeroBackground/HeroMap";
import Button from "@/commons/buttons/Button";

const Hero = () => {
    return (
        <section className="relative isolate min-h-screen w-full overflow-hidden pt-[86px] max-mobile:pt-[76px]">
            <HeroTiles />
            <div className="relative z-[1] mx-auto flex min-h-[calc(100vh-86px)] w-full max-w-[1280px] flex-col gap-16 p-12 max-laptop:gap-12 max-laptop:px-10 max-tablet:gap-10 max-tablet:px-8 max-mobile:min-h-[calc(100vh-76px)] max-mobile:gap-8 max-mobile:px-6 max-mobile:py-10">
                <h1 className="max-w-[780px] self-start font-sans text-[70px] leading-none font-bold tracking-[-0.055em] text-text-strong max-mobile:text-[44px]">
                    Corrientes,
                    <br />
                    leída en{" "}
                    <span className="font-serif font-normal tracking-normal text-grass italic">
                        capas.
                    </span>
                </h1>

                <div className="flex w-full max-w-[900px] flex-none items-center self-center">
                    <HeroMap />
                </div>

                <div className="flex items-center justify-end gap-[26px] self-end [&>*]:w-[clamp(260px,30vw,320px)] max-tablet:w-full max-tablet:flex-col max-tablet:items-stretch max-tablet:[&>*]:w-full">
                    <Button
                        className="!grid grid-cols-[34px_minmax(0,1fr)_34px] gap-2 max-mobile:px-4 max-mobile:text-base"
                        variant="primary"
                        size="lg"
                        href="#evaluar-mi-terreno"
                        icon={
                            <span
                                className="inline-flex size-[34px] items-center justify-center rounded-[14px] bg-ink text-[28px] leading-none text-lime"
                                aria-hidden="true"
                            >
                                <ArrowRight />
                            </span>
                        }
                    >
                        Evaluar mi terreno
                    </Button>
                    <Button
                        className="text-text-strong max-mobile:px-4 max-mobile:text-base"
                        variant="soft"
                        size="lg"
                        href="#como-funciona"
                    >
                        Cómo funciona
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
