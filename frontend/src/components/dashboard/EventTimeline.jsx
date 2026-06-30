import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, Skull, Sparkles } from "lucide-react";
import { timeAgo } from "../../lib/format";

const META = {
  success: { icon: CheckCircle2, color: "#34d399" },
  error: { icon: AlertTriangle, color: "#fb7185" },
  warn: { icon: Skull, color: "#818cf8" },
  info: { icon: Sparkles, color: "#22d3ee" },
  system: { icon: Info, color: "#94a3b8" },
};

export default function EventTimeline({ events }) {
  return (
    <div className="glass flex h-full flex-col rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-white">Event Stream</h3>
        <span className="label-mono">live</span>
      </div>
      <div className="-mr-2 flex-1 space-y-3 overflow-y-auto pr-2" style={{ maxHeight: 520 }}>
        <AnimatePresence initial={false}>
          {events.map((e) => {
            const m = META[e.level] || META.info;
            const Icon = m.icon;
            return (
              <motion.div
                key={e.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex gap-3"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: `${m.color}1a`, color: m.color }}>
                  <Icon size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white/90">{e.title}</p>
                  <p className="truncate text-xs text-white/45" title={e.detail}>{e.detail}</p>
                </div>
                <span className="shrink-0 text-[10px] text-white/30">{timeAgo(e.ts)}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {events.length === 0 && (
          <p className="py-10 text-center text-sm text-white/40">Awaiting cluster activity…</p>
        )}
      </div>
    </div>
  );
}
