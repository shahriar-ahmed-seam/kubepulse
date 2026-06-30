// In-browser Kubernetes cluster simulation.
// Powers KubePulse in standalone (mock) mode so the full experience — live
// pods, metrics, chaos injection and self-healing — works on Vercel with no
// backend. The simulation models deployments with a desired replica count and
// a reconciliation loop that recreates terminated pods, mirroring how a real
// Kubernetes control plane behaves.

const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const hex = (n) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");

const NODES = ["kube-node-alpha", "kube-node-bravo", "kube-node-charlie"];

const BLUEPRINTS = [
  { app: "web-gateway", namespace: "production", image: "nginx:1.27-alpine", replicas: 4, kind: "web", port: 443 },
  { app: "api-core", namespace: "production", image: "kubepulse/api:2.4.1", replicas: 3, kind: "api", port: 8080 },
  { app: "auth-service", namespace: "production", image: "kubepulse/auth:1.9.0", replicas: 2, kind: "api", port: 9000 },
  { app: "payment-worker", namespace: "production", image: "kubepulse/payments:3.1.0", replicas: 2, kind: "worker", port: 0 },
  { app: "redis-cache", namespace: "data", image: "redis:7.2", replicas: 2, kind: "data", port: 6379 },
  { app: "postgres-primary", namespace: "data", image: "postgres:16", replicas: 1, kind: "data", port: 5432 },
  { app: "analytics-stream", namespace: "data", image: "kubepulse/stream:0.8.2", replicas: 2, kind: "worker", port: 7070 },
  { app: "ml-inference", namespace: "ml", image: "kubepulse/inference:1.2.0", replicas: 2, kind: "api", port: 8501 },
];

const LOG_TEMPLATES = {
  web: [
    '{ts} [info] 200 GET /healthz 0.4ms',
    '{ts} [info] 200 GET /api/v1/orders 12.7ms upstream=api-core',
    '{ts} [info] TLS handshake completed client={ip}',
    '{ts} [warn] 429 rate limit applied for client={ip}',
  ],
  api: [
    '{ts} [info] request handled route=/v1/users status=200 dur=8ms',
    '{ts} [info] cache hit key=session:{hex}',
    '{ts} [debug] db pool acquired conns=12/50',
    '{ts} [warn] slow query 320ms SELECT * FROM events',
  ],
  worker: [
    '{ts} [info] job consumed queue=tasks id={hex} attempt=1',
    '{ts} [info] processed batch size=128 in 240ms',
    '{ts} [info] checkpoint committed offset={n}',
  ],
  data: [
    '{ts} [info] accepted connection from {ip}',
    '{ts} [info] background snapshot complete keys={n}',
    '{ts} [info] replication lag 0ms',
  ],
};

const ERROR_LOGS = [
  '{ts} [error] OOMKilled: container exceeded memory limit (512Mi)',
  '{ts} [error] panic: runtime error: invalid memory address',
  '{ts} [error] liveness probe failed: HTTP 503',
  '{ts} [fatal] CrashLoopBackOff: restarting container',
];

function logLine(kind, broken) {
  const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
  const tpl = broken && Math.random() < 0.6 ? pick(ERROR_LOGS) : pick(LOG_TEMPLATES[kind] || LOG_TEMPLATES.api);
  return tpl
    .replace("{ts}", ts)
    .replace("{ip}", `10.244.${Math.floor(rand(0, 4))}.${Math.floor(rand(2, 250))}`)
    .replace("{hex}", hex(8))
    .replace("{n}", Math.floor(rand(100, 99999)));
}

function makePod(bp) {
  const id = `${hex(9)}-${hex(5)}`;
  const broken = Math.random() < 0.06;
  const created = Date.now() - rand(0, 6) * 3600 * 1000;
  return {
    name: `${bp.app}-${id}`,
    app: bp.app,
    kind: bp.kind,
    image: bp.image,
    namespace: bp.namespace,
    status: "Pending",
    phase: "Pending",
    ready: `0/1`,
    restarts: broken ? Math.floor(rand(1, 9)) : 0,
    node: pick(NODES),
    ip: `10.244.${Math.floor(rand(0, 4))}.${Math.floor(rand(2, 250))}`,
    createdAt: created,
    broken,
    // Live metrics
    cpu: 0,
    mem: 0,
    net: 0,
    history: Array.from({ length: 24 }, () => rand(20, 60)),
    isNew: true,
    _pendingUntil: Date.now() + rand(900, 2600),
    _terminateAt: null,
  };
}

export class ClusterSimulator {
  constructor() {
    this.pods = [];
    this.events = [];
    this.startedAt = Date.now();
    BLUEPRINTS.forEach((bp) => {
      for (let i = 0; i < bp.replicas; i++) {
        const p = makePod(bp);
        p.isNew = false;
        p._pendingUntil = Date.now() - 1; // already up
        p.status = p.broken ? "Failed" : "Running";
        p.phase = p.status;
        p.ready = p.broken ? "0/1" : "1/1";
        p.cpu = rand(8, 55);
        p.mem = rand(20, 70);
        p.net = rand(2, 40);
        this.pods.push(p);
      }
    });
    this.pushEvent("system", "Cluster connected", `${this.pods.length} pods across ${this.namespaceCount()} namespaces`);
  }

  namespaceCount() {
    return new Set(BLUEPRINTS.map((b) => b.namespace)).size;
  }

  pushEvent(level, title, detail) {
    this.events.unshift({ id: hex(8), level, title, detail, ts: Date.now() });
    this.events = this.events.slice(0, 40);
  }

  desiredFor(app) {
    return BLUEPRINTS.find((b) => b.app === app)?.replicas ?? 1;
  }

  // Advance the simulation one tick.
  tick() {
    const now = Date.now();

    // Update metrics + lifecycle for each pod.
    this.pods.forEach((p) => {
      if (p.status === "Pending" && now >= p._pendingUntil) {
        p.status = p.broken ? "Failed" : "Running";
        p.phase = p.status;
        p.ready = p.broken ? "0/1" : "1/1";
        if (p.status === "Running") this.pushEvent("success", "Pod healthy", `${p.name} is now serving traffic`);
        else this.pushEvent("error", "Pod failed", `${p.name} entered ${p.broken ? "CrashLoopBackOff" : "Failed"}`);
      }
      if (p.status === "Terminating" && now >= p._terminateAt) {
        p._remove = true;
      }
      // Failed pods occasionally restart (kubelet backoff).
      if (p.status === "Failed" && Math.random() < 0.04) {
        p.restarts += 1;
        p.broken = Math.random() < 0.5;
        p.status = p.broken ? "Failed" : "Running";
        p.ready = p.broken ? "0/1" : "1/1";
        if (!p.broken) this.pushEvent("success", "Pod recovered", `${p.name} restarted successfully (restart #${p.restarts})`);
      }

      // Metrics wander realistically.
      const target = p.status === "Running" ? rand(10, 75) : p.status === "Failed" ? rand(0, 6) : rand(0, 20);
      p.cpu += (target - p.cpu) * 0.25 + rand(-4, 4);
      p.cpu = Math.max(0, Math.min(100, p.cpu));
      p.mem += (rand(25, 80) - p.mem) * 0.08;
      p.mem = Math.max(0, Math.min(100, p.mem));
      p.net = Math.max(0, p.net + rand(-6, 6));
      p.history = [...p.history.slice(1), p.cpu];
      if (p.isNew && now - p.createdAt > 6000) p.isNew = false;
    });

    // Remove terminated pods.
    const removed = this.pods.filter((p) => p._remove);
    this.pods = this.pods.filter((p) => !p._remove);

    // Reconciliation: recreate pods to match desired replicas (self-healing).
    const byApp = {};
    this.pods.forEach((p) => {
      byApp[p.app] = (byApp[p.app] || 0) + 1;
    });
    BLUEPRINTS.forEach((bp) => {
      const current = byApp[bp.app] || 0;
      if (current < bp.replicas) {
        for (let i = current; i < bp.replicas; i++) {
          const np = makePod(bp);
          np.broken = false; // healed pods come up clean
          this.pods.push(np);
          this.pushEvent("info", "Self-healing", `Scheduler recreated ${bp.app} pod to restore desired state (${bp.replicas} replicas)`);
        }
      }
    });

    removed.forEach((p) => {
      // event already logged on kill
    });

    return this.snapshot();
  }

  kill(name) {
    const p = this.pods.find((x) => x.name === name);
    if (!p || p.status === "Terminating") return false;
    p.status = "Terminating";
    p.phase = "Terminating";
    p.ready = "0/1";
    p._terminateAt = Date.now() + rand(1400, 2600);
    this.pushEvent("warn", "Chaos injected", `Termination signal sent to ${p.name}`);
    return true;
  }

  killApp(app) {
    let count = 0;
    this.pods.filter((p) => p.app === app && p.status !== "Terminating").forEach((p) => {
      if (this.kill(p.name)) count++;
    });
    this.pushEvent("warn", "Blast radius", `Killed ${count} pods of ${app} — watch the cluster self-heal`);
    return count;
  }

  logsFor(name) {
    const p = this.pods.find((x) => x.name === name);
    if (!p) return "";
    const lines = Array.from({ length: 80 }, () => logLine(p.kind, p.broken || p.status === "Failed"));
    return lines.join("\n");
  }

  snapshot() {
    return this.pods.map((p) => ({ ...p }));
  }
}
