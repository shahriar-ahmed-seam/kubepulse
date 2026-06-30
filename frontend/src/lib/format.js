// Small presentation helpers.

export const STATUS_META = {
  Running: { label: "Running", color: "#34d399", ring: "ring-status-running", glow: "rgba(52,211,153,0.5)" },
  Pending: { label: "Pending", color: "#fbbf24", ring: "ring-status-pending", glow: "rgba(251,191,36,0.5)" },
  Failed: { label: "Failed", color: "#fb7185", ring: "ring-status-failed", glow: "rgba(251,113,133,0.6)" },
  Terminating: { label: "Terminating", color: "#818cf8", ring: "ring-status-terminating", glow: "rgba(129,140,248,0.6)" },
  Succeeded: { label: "Succeeded", color: "#22d3ee", ring: "ring-status-succeeded", glow: "rgba(34,211,238,0.5)" },
  Unknown: { label: "Unknown", color: "#94a3b8", ring: "", glow: "rgba(148,163,184,0.4)" },
};

export function statusMeta(status) {
  return STATUS_META[status] || STATUS_META.Unknown;
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function pct(n) {
  return `${Math.round(n)}%`;
}

// Color for a 0-100 health value.
export function healthColor(value) {
  if (value >= 85) return "#34d399";
  if (value >= 60) return "#fbbf24";
  return "#fb7185";
}

export function timeAgo(date) {
  const s = Math.floor((Date.now() - date) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}
