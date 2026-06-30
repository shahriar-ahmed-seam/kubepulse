import React, { useEffect, useState } from "react";
import { Activity, Github, Radio } from "lucide-react";
import { APP } from "../../lib/config";

const LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "Live Demo", href: "#dashboard" },
  { label: "Architecture", href: "#architecture" },
];

export default function Navbar({ mode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-strong border-b border-white/10 py-3" : "border-b border-transparent py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-soft to-brand-deep text-ink-900 shadow-glow">
            <Activity size={20} strokeWidth={2.5} />
            <span className="absolute inset-0 rounded-xl ring-2 ring-brand/40 animate-pulse-ring" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Kube<span className="text-brand">Pulse</span>
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-white/65 transition-colors hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-emerald-glow/30 bg-emerald-glow/10 px-3 py-1.5 text-xs font-medium text-emerald-glow sm:flex">
            <Radio size={13} className="animate-pulse" />
            {mode === "mock" ? "Live Demo" : "Connected"}
          </span>
          <a href={APP.repo} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2">
            <Github size={16} />
            <span className="hidden sm:inline">Star</span>
          </a>
          <a href="#dashboard" className="btn-primary hidden px-4 py-2 sm:inline-flex">
            Launch Console
          </a>
        </div>
      </nav>
    </header>
  );
}
