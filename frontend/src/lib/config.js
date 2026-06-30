// Central runtime configuration for KubePulse.
// The app ships in "mock mode" by default so it runs fully standalone on
// Vercel (no backend / Kubernetes cluster required). Point it at a live
// FastAPI backend by setting VITE_API_URL and VITE_USE_MOCKS=false.

const env = import.meta.env;

export const API_URL = env.VITE_API_URL || "http://localhost:8000";

// Mock mode is ON unless explicitly disabled.
export const USE_MOCKS = String(env.VITE_USE_MOCKS ?? "true") !== "false";

// Polling cadence for the live cluster view (ms).
export const POLL_INTERVAL = Number(env.VITE_POLL_INTERVAL || 2000);

export const APP = {
  name: "KubePulse",
  tagline: "Real-Time Kubernetes Observability & Chaos Engineering",
  version: "2.0.0",
  repo: "https://github.com/shahriar-ahmed-seam/kubepulse",
};
