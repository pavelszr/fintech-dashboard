// Shared chart palette + axis defaults so every chart reads as one system.

export const CHART_COLORS = [
  "#6366f1", // brand/indigo
  "#14b8a6", // teal
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#0ea5e9", // sky
  "#10b981", // emerald
  "#f43f5e", // rose
  "#a855f7", // purple
  "#eab308", // yellow
  "#06b6d4", // cyan
];

export function colorAt(i: number): string {
  return CHART_COLORS[i % CHART_COLORS.length];
}

export const axisTickStyle = {
  fontSize: 11,
  fill: "var(--text-subtle)",
} as const;
