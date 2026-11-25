import SingUp from "@/commons/forms/SingUp";
import TerraCorrientesLogo from "@/ilustrations/TerraCorrientesLogo";

const RegisterPage = () => {
    return (
        <main className="flex min-h-svh w-full px-[20px] pt-[86px] max-mobile:px-[6px] max-mobile:pt-[76px] min-[1100px]:px-0">
            <div className="grid min-h-[calc(100svh-86px)] w-full grid-cols-1 overflow-hidden bg-transparent [&>:last-child]:rounded-t-none [&>:last-child]:border-t-0 min-[1100px]:min-h-[calc(100svh-108px)] min-[1100px]:grid-cols-2 max-mobile:min-h-[calc(100svh-76px)] min-[1100px]:m-[14px] min-[1100px]:mt-[8px] min-[1100px]:[&>:first-child]:rounded-tr-none min-[1100px]:[&>:last-child]:rounded-l-none min-[1100px]:[&>:last-child]:rounded-tr-[28px] min-[1100px]:[&>:last-child]:border-t min-[1100px]:[&>:last-child]:border-l-0">
                <section className="flex min-h-[220px] min-w-0 flex-col justify-end rounded-t-[28px] border-x border-t border-neutral-white/13 bg-base/20 p-[24px] backdrop-blur-[2px] max-mobile:min-h-[190px] max-mobile:p-[20px] min-[1100px]:min-h-0 min-[1100px]:rounded-l-[28px] min-[1100px]:border-y min-[1100px]:border-r-0 min-[1100px]:p-[clamp(24px,3vw,40px)]">
                    <div className="max-w-[520px]">
                        <div className="mb-[12px] [&_svg]:size-[34px] min-[1100px]:mb-[18px] min-[1100px]:[&_svg]:size-[42px]">
                            <TerraCorrientesLogo />
                        </div>
                        <h1 className="text-[26px] leading-[1.05] font-semibold tracking-[-0.045em] text-text-strong tablet:text-[30px] min-[1100px]:text-[clamp(30px,3vw,44px)]">
                            Bienvenido a TerraCorrientes
                        </h1>
                        <p className="mt-[10px] max-w-[480px] text-[14px] leading-[1.5] text-text-muted min-[1100px]:mt-[16px] min-[1100px]:text-[16px] min-[1100px]:leading-[1.6]">
                            Creá tu cuenta gratis y empezá a leer el territorio
                            en capas.
                        </p>
                    </div>
                </section>
                <SingUp />
            </div>
        </main>
    );
};

export default RegisterPage;
