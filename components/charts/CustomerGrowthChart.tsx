"use client";

import {
  CartesianGrid,
  Line,
  ComposedChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { CustomerGrowthPoint } from "@/lib/types";
import { formatNumber } from "@/lib/format";
import { axisTickStyle } from "./chartTheme";
import { makeTooltip } from "./ChartTooltip";

const Tip = makeTooltip((v) => formatNumber(v));

export function CustomerGrowthChart({ data }: { data: CustomerGrowthPoint[] }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={axisTickStyle}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            tick={axisTickStyle}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => formatNumber(v)}
          />
          <Tooltip content={<Tip />} cursor={{ stroke: "var(--border-strong)" }} />
          <Bar
            dataKey="newCustomers"
            name="New customers"
            fill="#14b8a6"
            radius={[4, 4, 0, 0]}
            barSize={14}
            opacity={0.55}
          />
          <Line
            type="monotone"
            dataKey="cumulativeCustomers"
            name="Cumulative"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
