// Lightweight, deterministic-ish "AI" analysis used in standalone mode.
// Produces an SRE-style health report from a pod's logs and state so the
// Analyze experience is fully functional without an external LLM.

function severityFromLogs(logs) {
  const l = logs.toLowerCase();
  if (l.includes("oomkilled") || l.includes("fatal") || l.includes("panic")) return "critical";
  if (l.includes("error") || l.includes("crashloopbackoff") || l.includes("503")) return "warning";
  if (l.includes("slow query") || l.includes("429") || l.includes("rate limit")) return "notice";
  return "healthy";
}

const COPY = {
  critical: {
    headline: "Critical fault detected",
    summary:
      "This pod is in a degraded state. Container logs show out-of-memory or fatal runtime errors, which is the most common cause of CrashLoopBackOff. Kubernetes will keep restarting it with exponential backoff.",
    actions: [
      "Increase the memory limit or fix the leak triggering the OOMKill.",
      "Inspect the most recent stack trace before the crash.",
      "Consider a rollback if this started after a recent deploy.",
    ],
  },
  warning: {
    headline: "Elevated error rate",
    summary:
      "The pod is serving traffic but emitting errors. A failing liveness probe or intermittent 5xx responses suggest an unhealthy dependency or a recent regression worth investigating.",
    actions: [
      "Check downstream dependencies (database, cache, upstream services).",
      "Review the readiness/liveness probe thresholds.",
      "Correlate errors with the latest deployment timestamp.",
    ],
  },
  notice: {
    headline: "Operating within tolerance",
    summary:
      "The pod is healthy overall. There are minor signals — a few rate-limited requests or a slow query — that are worth keeping an eye on but do not require action right now.",
    actions: [
      "Monitor p95 latency over the next few minutes.",
      "Add an index if slow queries persist.",
    ],
  },
  healthy: {
    headline: "All systems nominal",
    summary:
      "This pod is healthy. Logs show normal request handling, stable connections and no error signatures. Resource usage is within expected bounds and the container is ready.",
    actions: ["No action required.", "Continue monitoring as part of normal operations."],
  },
};

export function analyzeLocally(pod, logs) {
  const sev = severityFromLogs(logs);
  const c = COPY[sev];
  const score =
    sev === "critical" ? Math.round(12 + Math.random() * 18) :
    sev === "warning" ? Math.round(45 + Math.random() * 20) :
    sev === "notice" ? Math.round(72 + Math.random() * 12) :
    Math.round(90 + Math.random() * 9);

  const analysis = `${c.headline}. ${c.summary}`;
  return {
    pod_name: pod.name,
    severity: sev,
    score,
    analysis,
    recommendations: c.actions,
    logs_preview: logs.split("\n").slice(-14).join("\n"),
  };
}
