#!/usr/bin/env node
/**
 * Build-time Unsplash image curator.
 *
 * Fetches cinematic data-center photography from the Unsplash API and writes
 * stable, keyless CDN URLs into src/lib/images.generated.json. This keeps the
 * Unsplash access key strictly build-time only — it is never shipped to the
 * browser. The app falls back to the curated set in src/lib/images.js if this
 * file is not generated, so the build never depends on a network call.
 *
 * Usage:  UNSPLASH_ACCESS_KEY=xxxx node scripts/fetch-unsplash.mjs
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const KEY = process.env.UNSPLASH_ACCESS_KEY;
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "src", "lib", "images.generated.json");

const QUERIES = {
  hero: "data center server room dark cinematic",
  chaos: "server racks blue light",
  observe: "network connection abstract blue",
  ai: "technology glow dark",
  cta: "fiber optic data",
};

if (!KEY) {
  console.error("✗ UNSPLASH_ACCESS_KEY not set — skipping fetch (app uses curated fallback).");
  process.exit(0);
}

async function search(query) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    query
  )}&orientation=landscape&per_page=1&client_id=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for "${query}"`);
  const data = await res.json();
  const r = data.results?.[0];
  if (!r) throw new Error(`no results for "${query}"`);
  return {
    photo: r.urls.raw.split("?")[0].replace("https://images.unsplash.com/", ""),
    credit: { name: r.user.name, url: r.user.links.html },
  };
}

const out = {};
for (const [slot, q] of Object.entries(QUERIES)) {
  try {
    out[slot] = await search(q);
    console.log(`✓ ${slot}: ${out[slot].photo} (${out[slot].credit.name})`);
  } catch (e) {
    console.warn(`! ${slot}: ${e.message}`);
  }
}

await writeFile(OUT, JSON.stringify(out, null, 2));
console.log(`\nWrote ${OUT}`);
