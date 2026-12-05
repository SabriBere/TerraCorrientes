import Navbar from "@/commons/navbar/Navbar";

export default function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative isolate flex flex-1 flex-col">
            <div className="flex flex-1 flex-col">
                <Navbar showLandingLinks />
                {children}
            </div>
        </div>
    );
}
