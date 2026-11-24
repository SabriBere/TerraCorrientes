import Navbar from "@/commons/navbar/Navbar";
import Footer from "@/commons/footer/Footer";

export default function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative isolate flex flex-1 flex-col">
            <div className="flex flex-1 flex-col">
                <Navbar />
                {children}
            </div>
            <Footer />
        </div>
    );
}
