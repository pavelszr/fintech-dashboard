type Tone =
  | "neutral"
  | "green"
  | "red"
  | "amber"
  | "blue"
  | "violet"
  | "teal";

const toneMap: Record<Tone, string> = {
  neutral:
    "bg-bg-subtle text-content-muted ring-border-strong",
  green:
    "bg-accent-emerald/10 text-accent-emerald ring-accent-emerald/20",
  red: "bg-accent-rose/10 text-accent-rose ring-accent-rose/20",
  amber: "bg-accent-amber/10 text-accent-amber ring-accent-amber/20",
  blue: "bg-accent-sky/10 text-accent-sky ring-accent-sky/20",
  violet: "bg-accent-violet/10 text-accent-violet ring-accent-violet/20",
  teal: "bg-accent-teal/10 text-accent-teal ring-accent-teal/20",
};

// Map well-known domain statuses to a consistent tone.
const STATUS_TONE: Record<string, Tone> = {
  // transaction
  COMPLETED: "green",
  PENDING: "amber",
  FAILED: "red",
  // customer
  ACTIVE: "green",
  DORMANT: "amber",
  CHURNED: "red",
  // account
  OPEN: "green",
  FROZEN: "blue",
  CLOSED: "neutral",
  // loan
  PAID_OFF: "teal",
  DELINQUENT: "amber",
  DEFAULTED: "red",
  // segment
  RETAIL: "neutral",
  PREMIUM: "violet",
  BUSINESS: "blue",
};

export function Badge({
  children,
  tone,
}: {
  children: string;
  tone?: Tone;
}) {
  const resolved = tone ?? STATUS_TONE[children] ?? "neutral";
  const label = children.replace(/_/g, " ");
  return <span className={`badge ${toneMap[resolved]}`}>{label}</span>;
}
