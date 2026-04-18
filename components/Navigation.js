"use client";

import { MODULES, PRIORITY_META } from "@/lib/data";

const PRODUCT_NAV = [
  { id: "dashboard", icon: "◈", label: "Dashboard", badge: "LIVE" },
  { id: "products",  icon: "🎯", label: "Products & P&L" },
  { id: "cashflow",  icon: "💰", label: "Cash Flow" },
  { id: "marketing", icon: "📈", label: "Marketing" },
];

const PRD_NAV = [
  { id: "overview",    icon: "◇", label: "Product Overview" },
  { id: "features",   icon: "⊞", label: "Feature Map" },
  { id: "roadmap",    icon: "◎", label: "Roadmap" },
  { id: "competitive",icon: "⚔", label: "Competitive" },
];

const totalFeatures = MODULES.reduce((s, m) => s + m.features.length, 0);
const p0Count = MODULES.reduce((s, m) => s + m.features.filter((f) => f.priority === "P0").length, 0);

export default function Navigation({ activeView, onNavigate }) {
  const isProduct = ["dashboard","products","cashflow","marketing"].includes(activeView);
  const isPrd = ["overview","features","roadmap","competitive"].includes(activeView);

  return (
    <nav style={{
      width: 220, flexShrink: 0,
      background: "#060b12",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex", flexDirection: "column",
      position: "sticky", top: 0, height: "100vh", overflowY: "auto",
    }}>
      {/* Logo */}
      <div style={{ padding: "22px 18px 18px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #4f46e5, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#fff", flexShrink: 0 }}>$</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#f1f5f9", lineHeight: 1.1 }}>Financial OS</div>
            <div style={{ fontSize: 9, color: "#334155", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Ecommerce · MVP</div>
          </div>
        </div>
        {/* Store pill */}
        <div style={{ background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.18)", borderRadius: 7, padding: "6px 10px", display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ fontSize: 13 }}>🌊</span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#7dd3fc" }}>Coastal Active</div>
            <div style={{ fontSize: 9, color: "#334155" }}>Shopify · Growth Plan</div>
          </div>
        </div>
      </div>

      {/* Product Nav */}
      <div style={{ padding: "14px 10px 6px" }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: "#1e3a5f", letterSpacing: "0.14em", textTransform: "uppercase", padding: "0 10px 8px", display: "flex", alignItems: "center", gap: 6 }}>
          <span>PRODUCT DEMO</span>
          <span style={{ fontSize: 8, fontWeight: 700, color: "#0ea5e9", background: "rgba(14,165,233,0.15)", padding: "1px 5px", borderRadius: 3 }}>LIVE</span>
        </div>
        {PRODUCT_NAV.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} style={{
              display: "flex", alignItems: "center", gap: 9,
              width: "100%", padding: "9px 12px", borderRadius: 8,
              border: "none", cursor: "pointer", marginBottom: 2,
              background: isActive ? "rgba(129,140,248,0.12)" : "transparent",
              borderLeft: isActive ? "2px solid #818cf8" : "2px solid transparent",
              transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 14, color: isActive ? "#818cf8" : "#334155", width: 16, textAlign: "center" }}>{item.icon}</span>
              <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 400, color: isActive ? "#c7d2fe" : "#64748b", flex: 1, textAlign: "left" }}>{item.label}</span>
              {item.badge && <span style={{ fontSize: 8, fontWeight: 800, color: "#16a34a", background: "rgba(22,163,74,0.15)", padding: "2px 5px", borderRadius: 3 }}>{item.badge}</span>}
            </button>
          );
        })}
      </div>

      {/* Divider */}
      <div style={{ margin: "8px 16px", borderTop: "1px solid rgba(255,255,255,0.05)" }} />

      {/* PRD Nav */}
      <div style={{ padding: "6px 10px" }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: "#2d1b69", letterSpacing: "0.14em", textTransform: "uppercase", padding: "0 10px 8px" }}>PRD VIEWER</div>
        {PRD_NAV.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} style={{
              display: "flex", alignItems: "center", gap: 9,
              width: "100%", padding: "8px 12px", borderRadius: 8,
              border: "none", cursor: "pointer", marginBottom: 2,
              background: isActive ? "rgba(129,140,248,0.08)" : "transparent",
              borderLeft: isActive ? "2px solid #4f46e5" : "2px solid transparent",
              transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 13, color: isActive ? "#818cf8" : "#1e293b", width: 16, textAlign: "center" }}>{item.icon}</span>
              <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? "#a5b4fc" : "#334155", textAlign: "left" }}>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ marginTop: "auto", padding: "14px 16px 20px", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
        <div style={{ fontSize: 9, color: "#1e293b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>PRD Scope</div>
        {[
          { label: "Total features", value: totalFeatures, color: "#334155" },
          { label: "P0 must-have", value: p0Count, color: PRIORITY_META.P0.color },
          { label: "Modules", value: MODULES.length, color: "#334155" },
        ].map((s) => (
          <div key={s.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <span style={{ fontSize: 10, color: "#1e3a5f" }}>{s.label}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: s.color, fontFamily: "var(--font-jetbrains), monospace" }}>{s.value}</span>
          </div>
        ))}
      </div>
    </nav>
  );
}
