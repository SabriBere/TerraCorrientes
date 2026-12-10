type FooterDashProps = {
    frontVersion: string;
    apiVersion: string | null;
};

const FooterDash = ({ frontVersion, apiVersion }: FooterDashProps) => {
    return (
        <footer className="mt-auto border-t border-line px-[clamp(20px,4vw,52px)] py-7 text-center">
            <p className="text-sm font-semibold text-text">
                TerraCorrientes · 2026
            </p>
            <p className="mt-1.5 font-mono text-[11px] tracking-[0.08em] text-text-muted">
                Web v{frontVersion} ·{" "}
                {apiVersion ? `API v${apiVersion}` : "API no disponible"}
            </p>
        </footer>
    );
};

export default FooterDash;
