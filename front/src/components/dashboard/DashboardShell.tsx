"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import FooterDash from "@/commons/footer/FooterDash";
import NavbarDash from "@/commons/navbar/NavbarDash";
import Sidebar from "@/commons/navbar/Sidebar";
import useSession from "@/hooks/useSession";

type DashboardShellProps = {
    children: ReactNode;
    frontVersion: string;
    apiVersion: string | null;
};

const DashboardShell = ({
    children,
    frontVersion,
    apiVersion,
}: DashboardShellProps) => {
    const pathname = usePathname();
    const router = useRouter();
    const { isUnauthenticated } = useSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const drawerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (isUnauthenticated) router.replace("/login");
    }, [isUnauthenticated, router]);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 900px)");
        const closeOnDesktop = (event: MediaQueryListEvent) => {
            if (event.matches) setMenuOpen(false);
        };

        if (desktop.matches) setMenuOpen(false);
        desktop.addEventListener("change", closeOnDesktop);
        return () => desktop.removeEventListener("change", closeOnDesktop);
    }, []);

    useEffect(() => {
        if (!menuOpen) return;

        const previousOverflow = document.body.style.overflow;
        const drawer = drawerRef.current;
        const focusable = drawer?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const animationFrame = requestAnimationFrame(() => {
            focusable?.[0]?.focus();
        });

        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
                return;
            }

            if (event.key !== "Tab" || !focusable?.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            cancelAnimationFrame(animationFrame);
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);

            if (!window.matchMedia("(min-width: 900px)").matches) {
                document.getElementById("dashboard-menu-button")?.focus();
            }
        };
    }, [menuOpen]);

    return (
        <div className="relative isolate flex min-h-svh flex-1 flex-col bg-[linear-gradient(180deg,var(--tc-app-glow-top)_0%,var(--tc-app)_42%,var(--tc-app-glow-bottom)_100%)]">
            <div className="fixed top-[12px] bottom-[12px] left-[12px] z-[40] hidden nav:flex">
                <Sidebar className="h-full" />
            </div>

            <NavbarDash
                menuOpen={menuOpen}
                onToggleMenu={() => setMenuOpen((open) => !open)}
            />

            <div
                className={[
                    "fixed inset-0 z-[50] bg-[#070a09b8] transition-opacity duration-[200ms] motion-reduce:transition-none nav:hidden",
                    menuOpen
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0",
                ].join(" ")}
                aria-hidden={!menuOpen}
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget)
                        setMenuOpen(false);
                }}
            >
                <div
                    id="dashboard-drawer"
                    ref={drawerRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menú"
                    inert={!menuOpen}
                    className={[
                        "absolute top-[12px] bottom-[12px] left-[12px] w-[min(300px,calc(100vw-24px))] transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
                        menuOpen
                            ? "translate-x-0 opacity-100"
                            : "translate-x-[-24px] opacity-0",
                    ].join(" ")}
                >
                    <Sidebar
                        className="h-full !w-full"
                        onClose={() => setMenuOpen(false)}
                        onNavigate={() => setMenuOpen(false)}
                    />
                </div>
            </div>

            <div className="flex min-h-svh flex-1 flex-col pt-[82px] nav:pt-0 nav:pl-[260px]">
                <div className="flex flex-1 flex-col">{children}</div>
                <FooterDash
                    frontVersion={frontVersion}
                    apiVersion={apiVersion}
                />
            </div>
        </div>
    );
};

export default DashboardShell;
