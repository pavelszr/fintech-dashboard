"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { SplitDatum } from "@/lib/types";
import { formatNumber } from "@/lib/format";
import { colorAt } from "./chartTheme";
import { makeTooltip } from "./ChartTooltip";

const Tip = makeTooltip((v) => `${formatNumber(v)}`);

export function SplitDonutChart({ data }: { data: SplitDatum[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-[200px] w-full max-w-[200px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={2}
              stroke="var(--bg-elevated)"
              strokeWidth={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={colorAt(i)} />
              ))}
            </Pie>
            <Tooltip content={<Tip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold text-content">
            {formatNumber(total)}
          </span>
          <span className="text-[11px] text-content-subtle">total</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2">
        {data.map((d, i) => {
          const pct = total > 0 ? (d.value / total) * 100 : 0;
          return (
            <li key={d.name} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: colorAt(i) }}
              />
              <span className="text-content-muted">
                {d.name.charAt(0) + d.name.slice(1).toLowerCase()}
              </span>
              <span className="ml-auto font-medium text-content">
                {pct.toFixed(0)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
