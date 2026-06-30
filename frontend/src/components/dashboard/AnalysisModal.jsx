import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, CheckCircle2, Lightbulb, Loader2, Terminal, X } from "lucide-react";
import RadialGauge from "../ui/RadialGauge";
import { healthColor } from "../../lib/format";

const SEV = {
  critical: { label: "Critical", color: "#fb7185" },
  warning: { label: "Warning", color: "#fbbf24" },
  notice: { label: "Notice", color: "#22d3ee" },
  healthy: { label: "Healthy", color: "#34d399" },
};

export default function AnalysisModal({ open, pod, data, loading, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ background: "rgba(3,5,10,0.78)", backdropFilter: "blur(8px)" }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="glass-strong relative max-h-[88vh] w-full max-w-2xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand-soft">
                  <Brain size={22} />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">AI Incident Analysis</h2>
                  <p className="truncate font-mono text-xs text-white/45" style={{ maxWidth: 320 }}>{pod?.name}</p>
                </div>
              </div>
              <button onClick={onClose} className="text-white/40 transition hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="max-h-[calc(88vh-90px)] overflow-y-auto p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 size={40} className="animate-spin text-brand" />
                  <p className="mt-4 text-sm text-white/70">Reading logs and scoring health…</p>
                  <p className="mt-1 text-xs text-white/40">Correlating signals across the pod lifecycle</p>
                </div>
              ) : data ? (
                <div className="space-y-6">
                  {/* Score + severity */}
                  <div className="flex flex-col items-center gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:flex-row">
                    <RadialGauge value={data.score} color={healthColor(data.score)} size={120} label="Score" />
                    <div className="flex-1 text-center sm:text-left">
                      <span
                        className="chip"
                        style={{
                          borderColor: `${(SEV[data.severity] || SEV.notice).color}55`,
                          color: (SEV[data.severity] || SEV.notice).color,
                          background: `${(SEV[data.severity] || SEV.notice).color}1a`,
                        }}
                      >
                        {(SEV[data.severity] || SEV.notice).label}
                      </span>
                      <p className="mt-3 leading-relaxed text-white/80">{data.analysis}</p>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {data.recommendations?.length > 0 && (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Lightbulb size={16} className="text-amber-glow" /> Recommended actions
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {data.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-white/70">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-glow" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Logs */}
                  <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-glow">
                      <Terminal size={16} /> Recent log stream
                    </h3>
                    <pre className="max-h-52 overflow-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-white/50">
                      {data.logs_preview || "No logs available"}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="py-20 text-center text-white/40">No analysis data available.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
