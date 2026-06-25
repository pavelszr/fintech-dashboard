"use client";

import type { TooltipProps } from "recharts";
import type {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";

type Formatter = (value: number, name: string) => string;

export function makeTooltip(format: Formatter) {
  return function CustomTooltip({
    active,
    payload,
    label,
  }: TooltipProps<ValueType, NameType>) {
    if (!active || !payload || payload.length === 0) return null;
    return (
      <div className="rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs shadow-card-hover">
        {label !== undefined && (
          <div className="mb-1 font-medium text-content">{String(label)}</div>
        )}
        <div className="flex flex-col gap-1">
          {payload.map((entry, i) => (
            <div key={i} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: entry.color }}
              />
              <span className="text-content-muted">{String(entry.name)}</span>
              <span className="ml-auto font-medium text-content">
                {format(Number(entry.value ?? 0), String(entry.name ?? ""))}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };
}
