"use client";

import {
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type ReactNode,
} from "react";

type RevealVariant = "up" | "scale" | "side";

type RevealProps = {
    children: ReactNode;
    variant?: RevealVariant;
    delay?: number;
    className?: string;
};

type RevealStyle = CSSProperties & {
    "--reveal-delay": string;
};

const initialVariantClasses: Record<RevealVariant, string> = {
    up: "translate-y-[42px]",
    scale: "translate-y-[30px] scale-[0.96]",
    side: "translate-x-[-36px]",
};

const Reveal = ({
    children,
    variant = "up",
    delay = 0,
    className = "",
}: RevealProps) => {
    const revealRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const element = revealRef.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                setIsVisible(true);
                observer.disconnect();
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -8% 0px",
            }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const style: RevealStyle = {
        "--reveal-delay": `${Math.max(0, delay)}ms`,
    };

    return (
        <div
            ref={revealRef}
            style={style}
            className={[
                "transition-[opacity,translate,scale,filter] duration-[900ms] delay-[var(--reveal-delay)] ease-[cubic-bezier(.2,.7,.2,1)]",
                "motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-[opacity] motion-reduce:duration-[400ms]",
                isVisible
                    ? "translate-x-0 translate-y-0 scale-100 opacity-100 blur-none"
                    : `opacity-0 blur-[6px] ${initialVariantClasses[variant]}`,
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            {children}
        </div>
    );
};

export default Reveal;
