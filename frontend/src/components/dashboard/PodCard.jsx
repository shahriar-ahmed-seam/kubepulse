import React from "react";
import { motion } from "framer-motion";
import { Brain, Clock, Cpu, MemoryStick, RefreshCw, Server, Skull, Layers } from "lucide-react";
import Sparkline from "../ui/Sparkline";
import { statusMeta } from "../../lib/format";

const KIND_ICON = { web: Server, api: Layers, worker: RefreshCw, data: MemoryStick };

export default function PodCard({ pod, onKill, onAnalyze }) {
  const meta = statusMeta(pod.status);
  const KindIcon = KIND_ICON[pod.kind] || Server;
  const terminating = pod.status === "Terminating";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 16 }}
      animate={{ opacity: terminating ? 0.6 : 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, filter: "blur(6px)" }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-700/70 p-5 backdrop-blur-sm ${meta.ring}`}
    >
      {pod.isNew && (
        <span className="absolute right-3 top-3 rounded-full bg-emerald-glow/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-glow">
          NEW
        </span>
      )}

      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `${meta.color}1a`, color: meta.color }}
        >
          <KindIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-mono text-sm font-medium text-white" title={pod.name}>
            {pod.name}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-white/45">
            <span className="rounded bg-white/5 px-1.5 py-0.5">{pod.namespace}</span>
            <span className="truncate" title={pod.image}>{pod.image}</span>
          </div>
        </div>
      </div>

      {/* Status + sparkline */}
      <div className="mt-4 flex items-center justify-between">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ background: `${meta.color}1a`, color: meta.color }}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full opacity-70" style={{ background: meta.color, animation: pod.status === "Running" ? "ping 1.6s infinite" : "none" }} />
            <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: meta.color }} />
          </span>
          {meta.label}
        </span>
        <div className="h-9 w-24">
          <Sparkline data={pod.history} color={meta.color} height={36} width={96} />
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Metric icon={Cpu} value={`${Math.round(pod.cpu)}%`} label="CPU" />
        <Metric icon={MemoryStick} value={`${Math.round(pod.mem)}%`} label="MEM" />
        <Metric icon={RefreshCw} value={pod.restarts} label="Restarts" warn={pod.restarts > 0} />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-white/40">
        <span className="flex items-center gap-1"><Clock size={12} /> {pod.node}</span>
        <span className="font-mono">{pod.ip}</span>
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onAnalyze(pod)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand/10 py-2 text-xs font-semibold text-brand-soft transition hover:bg-brand/20"
        >
          <Brain size={14} /> Analyze
        </button>
        <button
          onClick={() => onKill(pod)}
          disabled={terminating}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-glow/30 bg-rose-glow/10 py-2 text-xs font-semibold text-rose-glow transition hover:bg-rose-glow/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Skull size={14} /> {terminating ? "Terminating" : "Kill"}
        </button>
      </div>
    </motion.div>
  );
}

function Metric({ icon: Icon, value, label, warn }) {
  return (
    <div className="rounded-xl bg-white/[0.03] py-2">
      <Icon size={13} className={`mx-auto ${warn ? "text-amber-glow" : "text-white/40"}`} />
      <div className={`mt-1 font-display text-sm font-bold ${warn ? "text-amber-glow" : "text-white"}`}>{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-white/35">{label}</div>
    </div>
  );
}
