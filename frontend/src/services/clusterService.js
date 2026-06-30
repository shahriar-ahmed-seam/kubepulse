// Unified data access layer.
// In mock mode everything is served from the in-browser ClusterSimulator.
// In live mode the same methods proxy to the FastAPI backend, so the entire
// UI is identical whether it runs standalone on Vercel or against a real
// Kubernetes cluster.

import axios from "axios";
import { API_URL, USE_MOCKS } from "../lib/config";
import { ClusterSimulator } from "../data/mockCluster";
import { analyzeLocally } from "./mockAI";

let sim = null;
function simulator() {
  if (!sim) sim = new ClusterSimulator();
  return sim;
}

const http = axios.create({ baseURL: API_URL, timeout: 6000 });

export const isMock = USE_MOCKS;

export const clusterService = {
  mode: USE_MOCKS ? "mock" : "live",

  // Advance + return current pods.
  async getStatus() {
    if (USE_MOCKS) return simulator().tick();
    const { data } = await http.get("/status");
    return data.map((p) => ({ ...p, history: p.history || [], cpu: p.cpu ?? 0, mem: p.mem ?? 0 }));
  },

  async getEvents() {
    if (USE_MOCKS) return simulator().events;
    return []; // backend events endpoint optional
  },

  async ping() {
    if (USE_MOCKS) return true;
    try {
      await http.get("/");
      return true;
    } catch {
      return false;
    }
  },

  async kill(name, namespace = "default") {
    if (USE_MOCKS) return { success: simulator().kill(name) };
    const { data } = await http.post(`/chaos/${name}?namespace=${namespace}`);
    return data;
  },

  async killApp(app) {
    if (USE_MOCKS) return { count: simulator().killApp(app) };
    // Live mode: caller kills individual pods; no-op aggregate here.
    return { count: 0 };
  },

  async analyze(name, namespace = "default") {
    if (USE_MOCKS) {
      const s = simulator();
      const pod = s.pods.find((p) => p.name === name) || { name };
      const logs = s.logsFor(name);
      await new Promise((r) => setTimeout(r, 700)); // feel of inference
      return analyzeLocally(pod, logs);
    }
    const { data } = await http.get(`/analyze/${name}?namespace=${namespace}`);
    return data;
  },
};
