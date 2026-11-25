import Hero from "@/components/hero/Hero";
import CardBanner from "@/commons/cards/CardBanner";
import Reveal from "@/commons/reveal/Reveal";

export default function Home() {
    return (
        <main className="flex flex-1 flex-col items-center justify-center text-center">
            <Hero />
            <section className="relative w-full bg-canvas pt-[clamp(40px,6vw,88px)] pb-[clamp(24px,4vw,48px)]">
                <Reveal
                    variant="scale"
                    className="mx-[clamp(20px,6vw,140px)] min-[1616px]:mx-auto min-[1616px]:max-w-[1336px]"
                >
                    <CardBanner />
                </Reveal>
            </section>
        </main>
    );
}
