import type { ReactNode } from "react";
import { TrendUpIcon, TrendDownIcon } from "@/components/icons";
import { formatPct } from "@/lib/format";

type KpiCardProps = {
  label: string;
  value: string;
  icon: ReactNode;
  deltaPct?: number;
  /** Caption shown under the value, e.g. "vs previous 30 days" */
  caption?: string;
  accent?: "brand" | "emerald" | "teal" | "amber" | "violet";
};

const accentMap: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  brand: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  emerald: "bg-accent-emerald/10 text-accent-emerald",
  teal: "bg-accent-teal/10 text-accent-teal",
  amber: "bg-accent-amber/10 text-accent-amber",
  violet: "bg-accent-violet/10 text-accent-violet",
};

export function KpiCard({
  label,
  value,
  icon,
  deltaPct,
  caption,
  accent = "brand",
}: KpiCardProps) {
  const hasDelta = typeof deltaPct === "number" && Number.isFinite(deltaPct);
  const up = (deltaPct ?? 0) >= 0;

  return (
    <div className="card group relative overflow-hidden p-5 transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentMap[accent]}`}
        >
          {icon}
        </span>
        {hasDelta && (
          <span
            className={`stat-chip ${
              up
                ? "bg-accent-emerald/10 text-accent-emerald"
                : "bg-accent-rose/10 text-accent-rose"
            }`}
          >
            {up ? (
              <TrendUpIcon className="h-3.5 w-3.5" />
            ) : (
              <TrendDownIcon className="h-3.5 w-3.5" />
            )}
            {formatPct(deltaPct!)}
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="text-2xl font-semibold tracking-tight text-content">
          {value}
        </div>
        <div className="mt-1 text-sm font-medium text-content-muted">{label}</div>
        {caption && (
          <div className="mt-0.5 text-xs text-content-subtle">{caption}</div>
        )}
      </div>
    </div>
  );
}
