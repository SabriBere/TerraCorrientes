import Hero from "@/components/landing/Hero";
import CardBanner from "@/commons/cards/CardBanner";
import Footer from "@/commons/footer/Footer";
import Reveal from "@/commons/scroll/Reveal";
import Faq from "@/components/landing/Faq";
import QuestionsBackground from "@/ilustrations/QuestionBackground/QuestionsBackground";
import HowItWorks from "@/components/landing/HowItWorks";

export default function Home() {
    return (
        <main className="flex flex-1 flex-col">
            <Hero />
            <HowItWorks />
            <section
                id="explorar-mapa"
                className="relative w-full scroll-mt-[86px] bg-canvas pt-[clamp(40px,6vw,88px)] pb-[clamp(24px,4vw,48px)] max-mobile:scroll-mt-[76px]"
            >
                <Reveal
                    variant="scale"
                    className="mx-[clamp(20px,6vw,140px)] min-[1616px]:mx-auto min-[1616px]:max-w-[1336px]"
                >
                    <CardBanner />
                </Reveal>
            </section>
            <section className="relative isolate w-full overflow-hidden bg-[linear-gradient(180deg,#0c100f_0%,#151e17_10%,#1a251c_45%,#18221a_80%,#121a14_100%)]">
                <QuestionsBackground className="[mask-image:linear-gradient(180deg,transparent_0%,#000_10%,#000_100%)] [-webkit-mask-image:linear-gradient(180deg,transparent_0%,#000_10%,#000_100%)]" />
                <Faq />
                <Footer />
            </section>
        </main>
    );
}
