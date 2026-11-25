import type { Metadata } from "next";
import { Inter_Tight, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

//tipografias
const interTight = Inter_Tight({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-inter-tight",
});
const plexMono = IBM_Plex_Mono({
    subsets: ["latin"],
    weight: ["400", "500"],
    variable: "--font-plex-mono",
});
const instrumentSerif = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    style: "italic",
    variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
    title: "TerraCorrientes",
    description:
        "Contexto territorial público de Corrientes para investigar un terreno antes de avanzar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="es"
            data-scroll-behavior="smooth"
            className={`${interTight.variable} ${plexMono.variable} ${instrumentSerif.variable} scroll-smooth motion-reduce:scroll-auto`}
        >
            <body className="flex min-h-svh flex-col bg-canvas">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
