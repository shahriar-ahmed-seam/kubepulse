import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Boxes, Cpu, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { HERO_4K, IMAGES } from "../../lib/images";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

export default function Hero({ stats }) {
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden">
      {/* Cinematic 4K backdrop */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_4K}
          alt="A dark data center aisle lit with cool blue light"
          className="h-full w-full scale-105 object-cover"
          fetchpriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/85 to-ink-900/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-ink-900/70" />
        <div className="absolute inset-0 bg-grid opacity-40" />
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 sm:px-8"
      >
        <motion.span
          variants={item}
          className="chip border-brand/30 bg-brand/10 text-brand-soft"
        >
          <Sparkles size={13} /> Now with AI-assisted incident analysis
        </motion.span>

        <motion.h1
          variants={item}
          className="mt-6 max-w-4xl font-display text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          See your cluster <span className="text-gradient">breathe</span>.
          <br />
          Break it on purpose.
          <br />
          Watch it <span className="text-gradient-gold">heal</span>.
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-7 max-w-xl text-lg leading-relaxed text-white/70"
        >
          KubePulse is a real-time observability and chaos-engineering console for Kubernetes.
          Visualize every pod, inject controlled failure, and prove resilience — wrapped in a
          cinematic interface your whole team will want to watch.
        </motion.p>

        <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#dashboard" className="btn-primary px-7 py-3.5 text-base">
            Launch Live Console <ArrowRight size={18} />
          </a>
          <a href="#features" className="btn-ghost px-7 py-3.5 text-base">
            <Terminal size={18} /> Explore Features
          </a>
        </motion.div>

        {/* Live stat ticker */}
        <motion.div
          variants={item}
          className="mt-14 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md sm:grid-cols-4"
        >
          <Stat icon={Boxes} value={stats.total} label="Live Pods" color="#22d3ee" />
          <Stat icon={ShieldCheck} value={`${stats.health}%`} label="Health Score" color="#34d399" />
          <Stat icon={Cpu} value={`${Math.round(stats.avgCpu)}%`} label="Avg CPU" color="#fbbf24" />
          <Stat icon={Boxes} value={stats.namespaces} label="Namespaces" color="#818cf8" />
        </motion.div>
      </motion.div>

      {/* Attribution */}
      <a
        href={IMAGES.hero.credit.url}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-4 right-5 z-10 text-[10px] text-white/30 hover:text-white/60"
      >
        Photo · {IMAGES.hero.credit.name} / Unsplash
      </a>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/40 lg:flex">
        <span className="label-mono">Scroll</span>
        <span className="h-10 w-px animate-pulse bg-gradient-to-b from-white/50 to-transparent" />
      </div>
    </section>
  );
}

function Stat({ icon: Icon, value, label, color }) {
  return (
    <div className="flex items-center gap-3 bg-ink-900/40 px-5 py-4">
      <Icon size={20} style={{ color }} />
      <div>
        <div className="font-display text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-white/50">{label}</div>
      </div>
    </div>
  );
}
