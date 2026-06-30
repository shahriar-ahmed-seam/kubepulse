import React from "react";
import { motion } from "framer-motion";
import { Boxes, Cloud, Cpu, Layers, MonitorSmartphone, Workflow } from "lucide-react";

const LAYERS = [
  {
    icon: MonitorSmartphone,
    title: "Console — React + Vite",
    body: "Cinematic SPA with framer-motion, a glassmorphic design system and a polling data layer. Ships standalone to Vercel.",
    tags: ["React 18", "Vite", "Tailwind", "Framer Motion"],
    accent: "#22d3ee",
  },
  {
    icon: Workflow,
    title: "API — FastAPI",
    body: "Async Python service exposing cluster status, chaos and analysis endpoints. CORS-ready and container-friendly.",
    tags: ["FastAPI", "Pydantic", "Uvicorn"],
    accent: "#818cf8",
  },
  {
    icon: Boxes,
    title: "Control Plane — Kubernetes",
    body: "The official Python client reads pods and deployments and issues termination signals against a real cluster.",
    tags: ["kubernetes-py", "kind", "kubectl"],
    accent: "#34d399",
  },
  {
    icon: Cpu,
    title: "Intelligence — AI Analysis",
    body: "Pod logs are scored and summarized. Plug in Gemini for live clusters, or use the built-in analyzer in demo mode.",
    tags: ["Gemini", "Local analyzer"],
    accent: "#fbbf24",
  },
];

export default function Architecture() {
  return (
    <section id="architecture" className="relative z-10 py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-violet-glow/30 bg-violet-glow/10 text-violet-glow">
            <Layers size={13} /> Architecture
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            A clean, layered system.
          </h2>
          <p className="mt-5 text-lg text-white/60">
            Four cooperating layers with a single data contract — so the exact same interface runs
            against a simulated cluster or a production one.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {LAYERS.map((l, i) => (
            <motion.div
              key={l.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-7"
            >
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                style={{ background: `${l.accent}1a`, color: l.accent }}
              >
                <l.icon size={24} />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-white">{l.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{l.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {l.tags.map((t) => (
                    <span key={t} className="chip border-white/10 bg-white/5 text-white/60">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/60">
          <Cloud size={18} className="text-brand" />
          Deployed on Vercel in demo mode — zero infrastructure, instant load, fully interactive.
        </div>
      </div>
    </section>
  );
}
