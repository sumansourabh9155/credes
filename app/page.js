"use client";

import { useState } from "react";
import Navigation from "@/components/Navigation";
import Dashboard from "@/components/app/Dashboard";
import Products from "@/components/app/Products";
import CashFlow from "@/components/app/CashFlow";
import Marketing from "@/components/app/Marketing";
import Overview from "@/components/views/Overview";
import FeatureMap from "@/components/views/FeatureMap";
import Roadmap from "@/components/views/Roadmap";
import Competitive from "@/components/views/Competitive";

const VIEWS = {
  dashboard:   Dashboard,
  products:    Products,
  cashflow:    CashFlow,
  marketing:   Marketing,
  overview:    Overview,
  features:    FeatureMap,
  roadmap:     Roadmap,
  competitive: Competitive,
};

export default function Home() {
  const [activeView, setActiveView] = useState("dashboard");
  const View = VIEWS[activeView];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0f1a", color: "#e2e8f0" }}>
      <Navigation activeView={activeView} onNavigate={setActiveView} />
      <main style={{ flex: 1, overflow: "auto", minWidth: 0 }}>
        <View />
      </main>
    </div>
  );
}
