import React, { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Boxes, Bomb, ChevronDown, Gauge, WifiOff } from "lucide-react";
import MetricsPanel from "./MetricsPanel";
import EventTimeline from "./EventTimeline";
import FilterBar from "./FilterBar";
import PodCard from "./PodCard";
import AnalysisModal from "./AnalysisModal";
import { useClusterState } from "../../hooks/ClusterContext";
import { useToast } from "../../hooks/useToast";
import { clusterService } from "../../services/clusterService";

export default function Dashboard() {
  const { pods, events, stats, connected, loaded } = useClusterState();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [namespace, setNamespace] = useState("All");
  const [chaosOpen, setChaosOpen] = useState(false);

  const [modal, setModal] = useState({ open: false, pod: null, data: null, loading: false });

  const namespaces = useMemo(() => [...new Set(pods.map((p) => p.namespace))].sort(), [pods]);
  const apps = useMemo(() => [...new Set(pods.map((p) => p.app).filter(Boolean))].sort(), [pods]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pods
      .filter((p) => (status === "All" ? true : p.status === status))
      .filter((p) => (namespace === "All" ? true : p.namespace === namespace))
      .filter((p) =>
        !q ? true : `${p.name} ${p.image} ${p.node} ${p.namespace}`.toLowerCase().includes(q)
      );
  }, [pods, query, status, namespace]);

  const handleKill = async (pod) => {
    await clusterService.kill(pod.name, pod.namespace);
    toast("chaos", "Chaos injected", `Termination signal sent to ${pod.app || pod.name}`);
  };

  const handleKillApp = async (app) => {
    setChaosOpen(false);
    const { count } = await clusterService.killApp(app);
    toast("chaos", "Blast radius triggered", `Killed ${count} ${app} pods — watch them self-heal`);
  };

  const handleAnalyze = async (pod) => {
    setModal({ open: true, pod, data: null, loading: true });
    try {
      const data = await clusterService.analyze(pod.name, pod.namespace);
      setModal({ open: true, pod, data, loading: false });
    } catch (e) {
      setModal({ open: true, pod, data: { analysis: "Analysis failed.", logs_preview: String(e) }, loading: false });
    }
  };

  return (
    <section id="dashboard" className="relative z-10 scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="chip border-emerald-glow/30 bg-emerald-glow/10 text-emerald-glow">
              <Gauge size={13} /> Live Console
            </span>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Cluster Control Room
            </h2>
            <p className="mt-3 max-w-xl text-white/60">
              A real-time view of every workload. Inject chaos, then watch Kubernetes restore
              desired state — live.
            </p>
          </div>

          {/* Chaos control */}
          <div className="relative">
            <button onClick={() => setChaosOpen((v) => !v)} className="btn-danger px-5 py-3">
              <Bomb size={16} /> Inject Chaos <ChevronDown size={14} />
            </button>
            <AnimatePresence>
              {chaosOpen && (
                <div className="glass-strong absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-2xl p-2 shadow-card">
                  <p className="px-3 py-2 text-xs text-white/45">Kill an entire service</p>
                  {apps.map((app) => (
                    <button
                      key={app}
                      onClick={() => handleKillApp(app)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-white/80 transition hover:bg-rose-glow/10 hover:text-rose-glow"
                    >
                      {app}
                      <Bomb size={13} />
                    </button>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {!connected && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-glow/30 bg-rose-glow/5 p-4 text-sm text-rose-glow">
            <WifiOff size={18} /> Backend disconnected. Showing last known state — check that the API is running.
          </div>
        )}

        {/* Metrics */}
        <MetricsPanel stats={stats} />

        {/* Filters */}
        <div className="mt-6">
          <FilterBar
            query={query}
            setQuery={setQuery}
            status={status}
            setStatus={setStatus}
            namespace={namespace}
            setNamespace={setNamespace}
            namespaces={namespaces}
            count={filtered.length}
          />
        </div>

        {/* Grid + timeline */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-9">
            {!loaded ? (
              <SkeletonGrid />
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-24 text-center">
                <Boxes size={48} className="text-white/25" />
                <p className="mt-4 text-white/50">No pods match your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filtered.map((pod) => (
                    <PodCard key={`${pod.namespace}-${pod.name}`} pod={pod} onKill={handleKill} onAnalyze={handleAnalyze} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
          <div className="lg:col-span-3">
            <EventTimeline events={events} />
          </div>
        </div>
      </div>

      <AnalysisModal
        open={modal.open}
        pod={modal.pod}
        data={modal.data}
        loading={modal.loading}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />
    </section>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-64 rounded-2xl border border-white/10 shimmer" />
      ))}
    </div>
  );
}
