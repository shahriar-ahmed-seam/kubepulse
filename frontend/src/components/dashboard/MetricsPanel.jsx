import React, { useEffect, useRef, useState } from "react";
import { Activity, Boxes, Cpu, MemoryStick, RefreshCw, Layers } from "lucide-react";
import RadialGauge from "../ui/RadialGauge";
import Sparkline from "../ui/Sparkline";
import { healthColor } from "../../lib/format";

export default function MetricsPanel({ stats }) {
  const cpuHist = useRollingHistory(stats.avgCpu);
  const memHist = useRollingHistory(stats.avgMem);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Health gauge */}
      <div className="glass flex flex-col items-center justify-center rounded-2xl p-6 lg:col-span-3">
        <RadialGauge value={stats.health} color={healthColor(stats.health)} />
        <p className="mt-3 text-center text-xs text-white/50">
          {stats.running}/{stats.total} pods ready
        </p>
      </div>

      {/* CPU / MEM trend */}
      <div className="grid gap-4 lg:col-span-5 sm:grid-cols-2">
        <TrendCard icon={Cpu} label="Cluster CPU" value={`${Math.round(stats.avgCpu)}%`} data={cpuHist} color="#22d3ee" />
        <TrendCard icon={MemoryStick} label="Cluster Memory" value={`${Math.round(stats.avgMem)}%`} data={memHist} color="#818cf8" />
      </div>

      {/* Counters */}
      <div className="grid grid-cols-2 gap-4 lg:col-span-4">
        <Counter icon={Boxes} label="Total Pods" value={stats.total} color="#67e8f9" />
        <Counter icon={Activity} label="Running" value={stats.running} color="#34d399" />
        <Counter icon={RefreshCw} label="Restarts" value={stats.restarts} color="#fbbf24" />
        <Counter icon={Layers} label="Namespaces" value={stats.namespaces} color="#818cf8" />
      </div>
    </div>
  );
}

function TrendCard({ icon: Icon, label, value, data, color }) {
  return (
    <div className="glass overflow-hidden rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-white/60">
          <Icon size={16} style={{ color }} /> {label}
        </span>
        <span className="font-display text-xl font-bold text-white">{value}</span>
      </div>
      <div className="mt-3 h-12">
        <Sparkline data={data} color={color} height={48} width={240} />
      </div>
    </div>
  );
}

function Counter({ icon: Icon, label, value, color }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${color}1a`, color }}>
        <Icon size={18} />
      </span>
      <div>
        <div className="font-display text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-white/45">{label}</div>
      </div>
    </div>
  );
}

function useRollingHistory(value, length = 40) {
  const [hist, setHist] = useState(() => Array.from({ length }, () => value || 0));
  const ref = useRef(value);
  ref.current = value;
  useEffect(() => {
    const t = setInterval(() => {
      setHist((h) => [...h.slice(1), ref.current || 0]);
    }, 1500);
    return () => clearInterval(t);
  }, []);
  return hist;
}
