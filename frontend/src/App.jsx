import React from "react";
import { ToastProvider } from "./hooks/useToast";
import { ClusterProvider, useClusterState } from "./hooks/ClusterContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Hero from "./components/hero/Hero";
import Features from "./components/sections/Features";
import Architecture from "./components/sections/Architecture";
import Dashboard from "./components/dashboard/Dashboard";
import { clusterService } from "./services/clusterService";

// Top-level layout. The hero reads live stats from the same simulation that
// powers the dashboard, so the marketing numbers are real, not decorative.
function Shell() {
  const { stats } = useClusterState();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="aurora" />
      <Navbar mode={clusterService.mode} />
      <main className="relative">
        <Hero stats={stats} />
        <Features />
        <Dashboard />
        <Architecture />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <ClusterProvider>
        <Shell />
      </ClusterProvider>
    </ToastProvider>
  );
}
