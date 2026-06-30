import { useCallback, useEffect, useRef, useState } from "react";
import { clusterService } from "../services/clusterService";
import { POLL_INTERVAL } from "../lib/config";

// Polls the cluster service and derives stats + events.
export function useCluster() {
  const [pods, setPods] = useState([]);
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(clusterService.mode === "mock");
  const [loaded, setLoaded] = useState(false);
  const timer = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const data = await clusterService.getStatus();
      setPods(data);
      setEvents(await clusterService.getEvents());
      setConnected(true);
      setLoaded(true);
    } catch {
      setConnected(false);
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    timer.current = setInterval(refresh, POLL_INTERVAL);
    return () => clearInterval(timer.current);
  }, [refresh]);

  const stats = derive(pods);
  return { pods, events, stats, connected, loaded, refresh };
}

function derive(pods) {
  const running = pods.filter((p) => p.status === "Running").length;
  const pending = pods.filter((p) => p.status === "Pending").length;
  const failed = pods.filter((p) => p.status === "Failed").length;
  const terminating = pods.filter((p) => p.status === "Terminating").length;
  const total = pods.length;
  const restarts = pods.reduce((a, p) => a + (p.restarts || 0), 0);
  const avgCpu = total ? pods.reduce((a, p) => a + (p.cpu || 0), 0) / total : 0;
  const avgMem = total ? pods.reduce((a, p) => a + (p.mem || 0), 0) / total : 0;
  const namespaces = new Set(pods.map((p) => p.namespace)).size;
  // Health score: weighted readiness minus penalties for restarts.
  const readyRatio = total ? running / total : 1;
  const restartPenalty = Math.min(0.25, restarts * 0.01);
  const health = Math.round(Math.max(0, (readyRatio - restartPenalty)) * 100);

  return { total, running, pending, failed, terminating, restarts, avgCpu, avgMem, namespaces, health };
}
