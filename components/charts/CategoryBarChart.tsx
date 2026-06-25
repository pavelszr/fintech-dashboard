"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { CategoryDatum } from "@/lib/types";
import { formatCompactUsd } from "@/lib/format";
import { axisTickStyle, colorAt } from "./chartTheme";
import { makeTooltip } from "./ChartTooltip";

const Tip = makeTooltip((v) => formatCompactUsd(v));

export function CategoryBarChart({ data }: { data: CategoryDatum[] }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={axisTickStyle}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatCompactUsd(v)}
          />
          <YAxis
            type="category"
            dataKey="category"
            tick={axisTickStyle}
            tickLine={false}
            axisLine={false}
            width={92}
            tickFormatter={(v: string) =>
              v.charAt(0) + v.slice(1).toLowerCase()
            }
          />
          <Tooltip
            content={<Tip />}
            cursor={{ fill: "var(--bg-subtle)", opacity: 0.5 }}
          />
          <Bar dataKey="volumeUsd" name="Volume" radius={[0, 6, 6, 0]} barSize={16}>
            {data.map((_, i) => (
              <Cell key={i} fill={colorAt(i)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
