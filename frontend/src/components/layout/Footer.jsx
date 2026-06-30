import React from "react";
import { Activity, Github, Heart } from "lucide-react";
import { APP } from "../../lib/config";
import { IMAGES } from "../../lib/images";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-ink-800/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-soft to-brand-deep text-ink-900">
              <Activity size={20} strokeWidth={2.5} />
            </span>
            <span className="font-display text-lg font-bold text-white">
              Kube<span className="text-brand">Pulse</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            A real-time Kubernetes observability and chaos-engineering platform. Watch your
            cluster breathe, inject failure, and prove resilience — all from one cinematic console.
          </p>
        </div>

        <div>
          <h4 className="label-mono mb-4">Product</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><a className="hover:text-white" href="#features">Features</a></li>
            <li><a className="hover:text-white" href="#dashboard">Live Console</a></li>
            <li><a className="hover:text-white" href="#architecture">Architecture</a></li>
          </ul>
        </div>

        <div>
          <h4 className="label-mono mb-4">Resources</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><a className="hover:text-white" href={APP.repo} target="_blank" rel="noreferrer">GitHub</a></li>
            <li><a className="hover:text-white" href={`${APP.repo}#readme`} target="_blank" rel="noreferrer">Documentation</a></li>
            <li>
              <a className="hover:text-white" href={IMAGES.hero.credit.url} target="_blank" rel="noreferrer">
                Imagery — Unsplash
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-white/45 sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} KubePulse · v{APP.version} · MIT License</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart size={12} className="text-rose-glow" /> for the DevOps community
          </p>
          <a href={APP.repo} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white">
            <Github size={14} /> shahriar-ahmed-seam/kubepulse
          </a>
        </div>
      </div>
    </footer>
  );
}
