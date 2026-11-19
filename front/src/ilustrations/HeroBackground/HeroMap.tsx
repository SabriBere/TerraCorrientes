import Link from "next/link";

type HeroMapProps = {
    layer?: { label: string; progress: number };
    area?: {
        id: string;
        department: string;
        hectares: number;
        water: number;
        color: string;
    };
    evaluateHref?: string;
    layersHref?: string;
};

const glassClasses =
    "rounded-card border border-[#ffffff26] text-[#eef1ea] [background:linear-gradient(135deg,#ffffff1f_0%,#ffffff08_55%,#ffffff12_100%)] [backdrop-filter:blur(20px)_saturate(170%)] [-webkit-backdrop-filter:blur(20px)_saturate(170%)] [box-shadow:inset_0_1px_0_#ffffff4d,inset_0_-1px_0_#ffffff12,inset_0_0_24px_#ffffff08,0_24px_60px_#000000a6]";

const wireLineClasses =
    "fill-none stroke-[#c8e69a] [stroke-width:1] [stroke-dasharray:4_6] [vector-effect:non-scaling-stroke] animate-[hero-map-flow_1.2s_linear_infinite] [transition:stroke_250ms,stroke-opacity_250ms,stroke-width_250ms] motion-reduce:animate-none";

const wireStateClasses: Record<(typeof wires)[number]["id"], string> = {
    layer: "[stroke-opacity:0.5] group-has-[.layer-card:hover]/stage:stroke-[#e9ffbf] group-has-[.layer-card:hover]/stage:[stroke-width:1.8] group-has-[.layer-card:hover]/stage:[stroke-opacity:1]",
    area: "[stroke-opacity:0.5] group-has-[.area-card:hover]/stage:stroke-[#e9ffbf] group-has-[.area-card:hover]/stage:[stroke-width:1.8] group-has-[.area-card:hover]/stage:[stroke-opacity:1]",
    evaluate:
        "[stroke-opacity:0.5] group-has-[.node-evaluate:hover]/stage:stroke-[#e9ffbf] group-has-[.node-evaluate:hover]/stage:[stroke-width:1.8] group-has-[.node-evaluate:hover]/stage:[stroke-opacity:1] group-has-[.node-evaluate:focus-visible]/stage:stroke-[#e9ffbf] group-has-[.node-evaluate:focus-visible]/stage:[stroke-width:1.8] group-has-[.node-evaluate:focus-visible]/stage:[stroke-opacity:1]",
    layers: "[stroke-opacity:0.5] group-has-[.node-layers:hover]/stage:stroke-[#e9ffbf] group-has-[.node-layers:hover]/stage:[stroke-width:1.8] group-has-[.node-layers:hover]/stage:[stroke-opacity:1] group-has-[.node-layers:focus-visible]/stage:stroke-[#e9ffbf] group-has-[.node-layers:focus-visible]/stage:[stroke-width:1.8] group-has-[.node-layers:focus-visible]/stage:[stroke-opacity:1]",
    loop: "[stroke-opacity:0.28] group-has-[.node-evaluate:hover]/stage:stroke-[#e9ffbf] group-has-[.node-evaluate:hover]/stage:[stroke-width:1.8] group-has-[.node-evaluate:hover]/stage:[stroke-opacity:1] group-has-[.node-evaluate:focus-visible]/stage:stroke-[#e9ffbf] group-has-[.node-evaluate:focus-visible]/stage:[stroke-width:1.8] group-has-[.node-evaluate:focus-visible]/stage:[stroke-opacity:1] group-has-[.node-layers:hover]/stage:stroke-[#e9ffbf] group-has-[.node-layers:hover]/stage:[stroke-width:1.8] group-has-[.node-layers:hover]/stage:[stroke-opacity:1] group-has-[.node-layers:focus-visible]/stage:stroke-[#e9ffbf] group-has-[.node-layers:focus-visible]/stage:[stroke-width:1.8] group-has-[.node-layers:focus-visible]/stage:[stroke-opacity:1]",
};

const nodeClasses =
    "absolute z-[2] grid aspect-square w-[9%] place-items-center overflow-visible rounded-[18px] text-[#e6f5cf] no-underline animate-[hero-map-fade-in_800ms_1.2s_ease_both] [transition:border-color_200ms,box-shadow_250ms,transform_250ms] hover:-translate-y-[3px] hover:border-[#c8f06aaa] hover:text-text-strong hover:[box-shadow:0_0_0_4px_#c8f06a1a,0_24px_60px_#000000a6] focus-visible:-translate-y-[3px] focus-visible:border-[#c8f06aaa] focus-visible:text-text-strong focus-visible:outline-none focus-visible:[box-shadow:0_0_0_4px_#c8f06a1a,0_24px_60px_#000000a6] max-navigation:hidden [&_svg]:size-[26px] motion-reduce:animate-none";

const monoClasses = "font-mono text-[11px] tracking-[2px] text-text uppercase";

const wires = [
    {
        id: "layer",
        path: "M700 92 H660 L610 170",
        start: [700, 92],
        end: [610, 170],
        duration: "3.2s",
    },
    {
        id: "area",
        path: "M700 220 H660 L620 270",
        start: [700, 220],
        end: [620, 270],
        duration: "2.8s",
    },
    {
        id: "evaluate",
        path: "M110 332 H220 L365 360",
        start: [110, 332],
        end: [365, 360],
        duration: "3.6s",
    },
    {
        id: "layers",
        path: "M870 530 H790 L660 450",
        start: [870, 530],
        end: [660, 450],
        duration: "3s",
    },
    {
        id: "loop",
        path: "M65 380 V608 H915 V575",
        start: [65, 380],
        end: [915, 575],
        duration: "7s",
    },
] as const;

const featuredPath =
    "M354.6 282.6L355.7 284.8L352.2 290.6L353.1 292.8L353.6 289.1L356.4 289.7L362.8 280.9L357.9 283.3L354.2 282.0L352.9 278.4L362.6 276.2L366.4 283.0L367.0 278.7L372.5 274.5L373.1 278.7L368.6 282.2L374.9 285.4L374.5 288.9L370.2 292.9L371.0 296.3L373.6 298.1L382.6 297.5L379.7 292.4L381.1 287.4L388.6 291.8L385.6 296.0L393.5 293.6L396.0 297.8L396.8 307.7L403.5 308.7L403.8 311.3L399.0 315.6L397.3 323.9L392.7 326.9L390.3 324.2L390.7 309.2L384.7 309.2L382.6 300.6L379.9 305.8L375.8 302.8L374.1 304.2L374.0 310.5L370.7 307.1L368.8 297.6L364.2 303.1L361.9 297.6L356.9 301.8L366.0 310.4L362.0 315.3L342.5 298.3L349.3 306.9L361.4 315.7L354.1 320.6L360.8 323.9L358.3 331.3L353.7 334.5L352.2 324.6L352.4 326.8L349.3 327.8L346.0 325.9L341.3 329.7L337.6 328.6L336.3 326.0L339.9 323.6L340.1 321.4L337.2 324.7L334.5 325.0L334.6 322.8L339.9 314.3L337.2 315.7L331.9 326.6L327.2 329.7L323.4 321.8L323.7 307.4L330.6 302.7L329.3 299.0L331.4 295.4L348.5 286.5L349.3 287.7L346.0 290.4L347.8 292.1L354.6 282.6ZM337.7 319.8L339.8 317.9L337.6 318.2L337.7 319.8Z";
const featuredCenter = { x: 360.3, y: 304.7 };

const defaultArea = {
    id: "IGN-COR-185",
    department: "Mercedes",
    hectares: 73445,
    water: 0.2,
    color: "#5b9d76",
};

const formatNumber = (value: number, decimals = 0) =>
    value.toLocaleString("es-AR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

export default function HeroMap({
    layer = { label: "Agua permanente", progress: 33 },
    area = defaultArea,
    evaluateHref = "/register",
    layersHref = "#como-funciona",
}: HeroMapProps) {
    return (
        <div className="group/stage relative mx-auto aspect-[16/10] w-full max-w-[1100px] animate-[hero-map-fade-in_1.4s_0.2s_ease_both] max-tablet:flex max-tablet:aspect-auto max-tablet:flex-col max-tablet:items-center max-tablet:gap-4 motion-reduce:animate-none">
            <svg
                className="pointer-events-none absolute inset-0 size-full overflow-visible max-navigation:hidden"
                viewBox="0 0 1000 625"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                {wires.map((wire) => (
                    <g key={wire.id}>
                        <path
                            className={`${wireLineClasses} ${wireStateClasses[wire.id]}`}
                            d={wire.path}
                        />
                        <circle
                            className="fill-text-strong"
                            cx={wire.start[0]}
                            cy={wire.start[1]}
                            r={3.5}
                        />
                        <circle
                            className="fill-text-strong"
                            cx={wire.end[0]}
                            cy={wire.end[1]}
                            r={3.5}
                        />
                        <circle
                            className="fill-[#e9ffbf] [filter:drop-shadow(0_0_6px_var(--tc-lime))] motion-reduce:hidden"
                            r={3}
                        >
                            <animateMotion
                                dur={wire.duration}
                                repeatCount="indefinite"
                                path={wire.path}
                            />
                        </circle>
                    </g>
                ))}
            </svg>

            <div className="absolute top-[4%] left-[21.5%] aspect-square w-[57%] max-tablet:relative max-tablet:top-auto max-tablet:left-auto max-tablet:w-[400px] max-tablet:max-w-full max-mobile:w-[300px]">
                <div
                    className="absolute inset-[14%] animate-[hero-map-breathe_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,#f3ffd9_0%,#cdef8a88_18%,#7fa83a33_42%,transparent_68%)] blur-[34px] motion-reduce:animate-none"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-[4%] rounded-full border border-[#ffffff12]"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-[4%] animate-[hero-map-spin_14s_linear_infinite] rounded-full [background:conic-gradient(from_0deg,transparent_0_55%,#e4ffb066_70%,#ffffffcc_75%,transparent_82%)] [mask:radial-gradient(farthest-side,transparent_calc(100%_-_1.5px),#000_calc(100%_-_1px))] [-webkit-mask:radial-gradient(farthest-side,transparent_calc(100%_-_1.5px),#000_calc(100%_-_1px))] motion-reduce:animate-none"
                    aria-hidden="true"
                />

                <div className="absolute inset-[11%] animate-[hero-map-float_9s_ease-in-out_infinite] [filter:drop-shadow(0_0_1px_#f2ffdcaa)_drop-shadow(0_0_22px_#c8f06a55)_drop-shadow(0_30px_40px_#000c)] motion-reduce:animate-none">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/hero/corrientes-map.svg"
                        alt="Mapa de Corrientes con las 200 áreas de cobertura del suelo del IGN"
                        width={680}
                        height={680}
                        className="absolute inset-0 block size-full"
                    />
                    <svg
                        className="absolute inset-0 block size-full"
                        viewBox="0 0 680 680"
                        aria-hidden="true"
                    >
                        <path
                            className="animate-[hero-map-draw_1.6s_1s_ease_forwards] fill-none stroke-text-strong [stroke-width:2] [stroke-dasharray:1] [stroke-dashoffset:1] [vector-effect:non-scaling-stroke] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]"
                            d={featuredPath}
                            pathLength={1}
                        />
                        <circle
                            className="origin-center animate-[hero-map-pulse_2.6s_1.6s_ease-out_infinite] fill-none stroke-[#e4f4ca] [stroke-width:1.4] [transform-box:fill-box] [vector-effect:non-scaling-stroke] motion-reduce:animate-none"
                            cx={featuredCenter.x}
                            cy={featuredCenter.y}
                            r={18}
                        />
                    </svg>
                </div>
            </div>

            <Link
                href={evaluateHref}
                className={`${glassClasses} ${nodeClasses} node-evaluate top-[46%] left-[2%]`}
                aria-label="Evaluar mi terreno"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M4 7l6-3 6 3 4-2v13l-4 2-6-3-6 3z" />
                    <path d="M10 4v13M16 7v13" />
                </svg>
                <span className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.6px] whitespace-nowrap text-[#b7c4ad]">
                    {"// tu terreno"}
                </span>
            </Link>

            <Link
                href={layersHref}
                className={`${glassClasses} ${nodeClasses} node-layers right-[4%] bottom-[8%]`}
                aria-label="Cómo funciona"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M12 3l9 5-9 5-9-5z" />
                    <path d="M3 13l9 5 9-5" />
                </svg>
                <span className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.6px] whitespace-nowrap text-[#b7c4ad]">
                    {"// capas"}
                </span>
            </Link>

            <div className="absolute top-[6%] left-[70%] flex w-[28%] min-w-[200px] flex-col gap-3 max-laptop:right-0 max-laptop:left-auto max-laptop:w-[min(32%,260px)] max-tablet:hidden motion-reduce:animate-none">
                <div
                    className={`${glassClasses} layer-card relative flex animate-[hero-map-fade-in_800ms_1.6s_ease_both] flex-col gap-2 overflow-hidden px-[14px] py-3 motion-reduce:animate-none`}
                >
                    <span className={monoClasses}>Capa activa</span>
                    <strong className="text-[15px] font-bold tracking-[-0.01em]">
                        {layer.label}
                    </strong>
                    <span className="block h-1 overflow-hidden rounded-[2px] bg-[#ffffff1a] [&_i]:block [&_i]:h-full [&_i]:bg-[linear-gradient(90deg,#9fd0c8,#d6f29a)]">
                        <i style={{ width: `${layer.progress}%` }} />
                    </span>
                </div>

                <div
                    className={`${glassClasses} area-card relative flex animate-[hero-map-fade-in_800ms_1.9s_ease_both] flex-col gap-1.5 overflow-hidden px-4 py-[14px] no-underline transition-colors duration-200 motion-reduce:animate-none`}
                >
                    <span className="flex justify-between gap-3">
                        <span className={monoClasses}>{area.id}</span>
                        <span className={monoClasses}>Ficha →</span>
                    </span>
                    <strong className="text-xl font-bold tracking-[-0.02em]">
                        {area.department}
                    </strong>
                    <span className="flex items-center gap-2 text-[13px] text-[#dfe5da] tabular-nums">
                        <i
                            className="size-2.5 rounded-[2px]"
                            style={{ background: area.color }}
                            aria-hidden="true"
                        />
                        {formatNumber(area.hectares)} ha · Agua{" "}
                        {formatNumber(area.water, 1)} %
                    </span>
                </div>
            </div>
        </div>
    );
}
