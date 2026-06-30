import React, { createContext, useContext } from "react";
import { useCluster } from "./useCluster";

const ClusterCtx = createContext(null);

// Single polling loop shared across hero + dashboard so the simulation
// advances at one consistent cadence.
export function ClusterProvider({ children }) {
  const cluster = useCluster();
  return <ClusterCtx.Provider value={cluster}>{children}</ClusterCtx.Provider>;
}

export function useClusterState() {
  const ctx = useContext(ClusterCtx);
  if (!ctx) throw new Error("useClusterState must be used within ClusterProvider");
  return ctx;
}
