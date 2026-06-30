import React from "react";
import { motion } from "framer-motion";
import { Activity, Brain, Gauge, Network, ShieldAlert, Waypoints, Zap, Eye } from "lucide-react";
import { unsplash, IMAGES } from "../../lib/images";

const FEATURES = [
  {
    icon: Eye,
    title: "Real-Time Observability",
    body: "Every pod across every namespace, streamed live with status, restarts, readiness and rolling CPU sparklines. No refresh required.",
    accent: "#22d3ee",
  },
  {
    icon: ShieldAlert,
    title: "Chaos Engineering",
    body: "Terminate a single pod or wipe an entire service with one click, then watch the control plane reconcile back to desired state.",
    accent: "#fb7185",
  },
  {
    icon: Brain,
    title: "AI Incident Analysis",
    body: "Surface root cause in seconds. KubePulse reads pod logs, scores health and recommends the next action like a senior SRE.",
    accent: "#818cf8",
  },
  {
    icon: Gauge,
    title: "Cluster Health Score",
    body: "A single, honest number. Readiness ratios and restart penalties roll into a live health gauge you can watch recover in real time.",
    accent: "#34d399",
  },
  {
    icon: Waypoints,
    title: "Event Timeline",
    body: "A continuous activity feed of scheduling, failures, chaos events and self-healing — your cluster's narrated story.",
    accent: "#fbbf24",
  },
  {
    icon: Network,
    title: "Runs Anywhere",
    body: "Standalone demo mode on Vercel with a full in-browser cluster simulator, or wire it to a live FastAPI + Kubernetes backend.",
    accent: "#67e8f9",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const card = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export default function Features() {
  return (
    <section id="features" className="relative z-10 py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-brand/30 bg-brand/10 text-brand-soft">
            <Zap size={13} /> Platform
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Everything an SRE needs,
            <br />
            <span className="text-gradient">beautifully in one place.</span>
          </h2>
          <p className="mt-5 text-lg text-white/60">
            Production-grade primitives — observability, resilience testing and intelligent
            analysis — composed into a single, fast, cinematic console.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((f) => (
            <motion.article
              key={f.title}
              variants={card}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ background: `${f.accent}1a`, color: f.accent }}
              >
                <f.icon size={24} />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">{f.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/55">{f.body}</p>
              <span
                className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: f.accent }}
              />
            </motion.article>
          ))}
        </motion.div>
      </div>

      {/* Showcase band */}
      <div id="platform" className="mx-auto mt-28 max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-white/10 bg-ink-800/60 lg:grid-cols-2">
          <div className="p-10 lg:p-14">
            <span className="label-mono">Chaos, controlled</span>
            <h3 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Inject failure with confidence.
            </h3>
            <p className="mt-4 text-white/60">
              Resilience isn't a promise — it's a property you test. Trigger a controlled outage and
              watch KubePulse animate the blast radius, then the recovery, in real time. It's the
              most convincing demo of Kubernetes self-healing you'll ever run.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              {["One-click pod termination", "Service-wide blast radius", "Animated self-healing", "Live event narration"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <Activity size={16} className="text-brand" /> {t}
                </li>
              ))}
            </ul>
            <a href="#dashboard" className="btn-primary mt-8 px-6 py-3">
              Try it live
            </a>
          </div>
          <div className="relative h-full min-h-[320px]">
            <img
              src={unsplash(IMAGES.chaos.photo, { w: 1600, q: 80 })}
              alt="Server racks bathed in blue light"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-800 via-ink-800/20 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
