import React from "react";
import { Search, X } from "lucide-react";

const STATUS_FILTERS = ["All", "Running", "Pending", "Failed", "Terminating"];

export default function FilterBar({ query, setQuery, status, setStatus, namespace, setNamespace, namespaces, count }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 lg:max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pods, images, nodes…"
          className="w-full rounded-xl border border-white/10 bg-ink-900/60 py-2.5 pl-9 pr-9 text-sm text-white placeholder-white/35 outline-none transition focus:border-brand/50"
        />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
            <X size={15} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={namespace}
          onChange={(e) => setNamespace(e.target.value)}
          className="rounded-xl border border-white/10 bg-ink-900/60 px-3 py-2.5 text-sm text-white/80 outline-none focus:border-brand/50"
        >
          <option value="All">All namespaces</option>
          {namespaces.map((ns) => (
            <option key={ns} value={ns}>{ns}</option>
          ))}
        </select>

        <div className="flex rounded-xl border border-white/10 bg-ink-900/60 p-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                status === s ? "bg-brand/20 text-brand-soft" : "text-white/50 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <span className="ml-1 text-xs text-white/40">{count} shown</span>
      </div>
    </div>
  );
}
