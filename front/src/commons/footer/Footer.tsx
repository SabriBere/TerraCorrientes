const Footer = () => {
    return (
        <footer className="flex min-h-[190px] items-center justify-center px-6 pt-10 pb-[72px] max-mobile:min-h-40 max-mobile:px-[18px] max-mobile:pt-7 max-mobile:pb-[50px]">
            <div className="flex flex-col items-center gap-2 text-center text-sm text-soft max-mobile:gap-1.5 max-mobile:text-xs">
                <span>© {new Date().getFullYear()} TerraCorrientes</span>
                <span>
                    Análisis territorial preliminar · Datos públicos del IGN e
                    INTA
                </span>
            </div>
        </footer>
    );
};

export default Footer;
