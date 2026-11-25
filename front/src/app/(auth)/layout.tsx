import Navbar from "@/commons/navbar/Navbar";
import Footer from "@/commons/footer/Footer";
import PixelBackground from "@/ilustrations/PixelBackground/PixelBackground";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative isolate flex flex-1 flex-col">
            <div className="flex flex-1 flex-col">
                <PixelBackground />
                <Navbar />
                {children}
                <Footer compact />
            </div>
        </div>
    );
}
