
import { ArrowRight } from "@/styles/icons";
import Link from "next/link";

type CommonCardProps = {
  className?: string;
};

type LayerCardProps = {
  variant: "layer";
  eyebrow?: string;
  label: string;
  progress: number;
};

type AreaCardProps = {
  variant: "area";
  id: string;
  department: string;
  hectares: string;
  hectaresUnit?: string;
  waterLabel?: string;
  water: string;
  color?: string;
  href?: string;
  actionLabel?: string;
};

type CardMiniProps = CommonCardProps & (LayerCardProps | AreaCardProps);

const eyebrowClasses =
  "font-mono text-[10px] uppercase tracking-[1.2px] text-sprout";

const glassClasses = [
  "w-full",
  "min-w-[200px]",
  "max-w-[300px]",
  "overflow-hidden",
  "rounded-[20px]",
  "border border-line",
  "text-text-strong",
  "text-left",
  "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--tc-text-strong)_12%,transparent)_0%,color-mix(in_srgb,var(--tc-text-strong)_3%,transparent)_55%,color-mix(in_srgb,var(--tc-text-strong)_7%,transparent)_100%)]",
  "backdrop-blur-[20px] backdrop-saturate-[1.7]",
  "shadow-[inset_0_1px_0_color-mix(in_srgb,var(--tc-text-strong)_30%,transparent),inset_0_-1px_0_color-mix(in_srgb,var(--tc-text-strong)_7%,transparent),inset_0_0_24px_color-mix(in_srgb,var(--tc-text-strong)_3%,transparent),0_24px_60px_color-mix(in_srgb,var(--tc-night)_65%,transparent)]",
  "transition-[translate,border-color] duration-200",
  "motion-reduce:transition-none",
].join(" ");

const CardMini = (props: CardMiniProps) => {
  const className = [
    glassClasses,
    "flex flex-col",
    props.variant === "layer"
      ? "gap-[10px] px-[14px] py-[12px] hover:border-lime/50"
      : "gap-[8px] px-[16px] py-[14px] hover:border-lime/50",
    props.className,
  ]
    .filter(Boolean)
    .join(" ");

  if (props.variant === "layer") {
    const progress = Math.min(100, Math.max(0, props.progress));

    return (
      <article className={className}>
        <span className={eyebrowClasses}>
          {props.eyebrow ?? "Capa activa"}
        </span>

        <strong className="text-xl leading-none font-bold tracking-[-0.03em] max-mobile:text-lg">
          {props.label}
        </strong>

        <div
          className="mt-auto h-2 overflow-hidden rounded-full bg-line-strong"
          role="progressbar"
          aria-label={`Progreso de ${props.label}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span
            className="block h-full rounded-full bg-[linear-gradient(90deg,var(--tc-water),var(--tc-lime))]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </article>
    );
  }

  return (
    <article className={className}>
      <div className="flex items-center justify-between gap-4">
        <span className={eyebrowClasses}>{props.id}</span>

        {props.href ? (
          <Link
            href={props.href}
            className={`${eyebrowClasses} inline-flex items-center gap-2 rounded-md transition-colors hover:text-lime`}
          >
            {props.actionLabel ?? "Ficha"}
            <span aria-hidden="true">
              <ArrowRight />
            </span>
          </Link>
        ) : (
          <span className={`${eyebrowClasses} inline-flex items-center gap-2`}>
            {props.actionLabel ?? "Ficha"}
            <span aria-hidden="true">
              <ArrowRight />
            </span>
          </span>
        )}
      </div>

      <strong className="text-xl leading-none font-bold tracking-[-0.04em] max-mobile:text-lg">
        {props.department}
      </strong>

      <div className="mt-auto flex items-center gap-3 text-sm text-text tabular-nums max-mobile:text-base">
        <span
          className="size-4 shrink-0 rounded-[3px]"
          style={{ backgroundColor: props.color ?? "var(--tc-forest)" }}
          aria-hidden="true"
        />

        <span>
          {props.hectares} {props.hectaresUnit ?? "ha"} ·{" "}
          {props.waterLabel ?? "Agua"} {props.water} %
        </span>
      </div>
    </article>
  );
};

export default CardMini;
