"use client";

import { COMPETITORS, CAPABILITY_MATRIX } from "@/lib/data";

const VAL_CONFIG = {
  full:     { label: "Full",      color: "#16a34a", bg: "rgba(22,163,74,0.12)",  dot: "●" },
  advanced: { label: "Advanced",  color: "#0ea5e9", bg: "rgba(14,165,233,0.12)", dot: "◆" },
  partial:  { label: "Partial",   color: "#f59e0b", bg: "rgba(245,158,11,0.12)", dot: "◑" },
  planned:  { label: "Planned",   color: "#818cf8", bg: "rgba(129,140,248,0.12)", dot: "◌" },
  basic:    { label: "Basic",     color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  daily:    { label: "Daily",     color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  "15min":  { label: "15 min",    color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  "shopify+":{ label: "Shopify+", color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  shopify:  { label: "Shopify",   color: "#475569", bg: "rgba(71,85,105,0.1)",   dot: "○" },
  multi:    { label: "Multi",     color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  yes:      { label: "Yes",       color: "#64748b", bg: "rgba(100,116,139,0.12)", dot: "○" },
  none:     { label: "—",         color: "#1e293b", bg: "transparent",           dot: "—" },
};

const GAPS = [
  { icon: "💰", title: "Cash Flow Forecasting", desc: "Zero competitors offer 30/60/90-day forward-looking cash position or runway metrics. The #1 unmet need in the market.", impact: "Unique in market" },
  { icon: "🧠", title: "Behavioral Analytics", desc: "No existing tool connects business decisions (price change, ad pause, product launch) to their financial outcome with quantified impact.", impact: "Unique in market" },
  { icon: "🎯", title: "True CM-Based ROAS", desc: "Competitors show revenue/spend. We show profit/spend — after COGS, shipping, fees, and returns. Fundamentally different signal.", impact: "Unique capability" },
  { icon: "📦", title: "Fully-Loaded SKU Margin", desc: "TrueProfit and BeProfit do partial COGS. Nobody does CM1+CM2+CM3 with real carrier data, real fees, attributed ad spend.", impact: "Market gap" },
];

const SEGMENTS = [
  { label: "Marketing-first", products: ["Triple Whale", "Polar Analytics"], focus: "Ad attribution, ROAS, CAC. Strong on creative analytics. Weak on true profit.", color: "#818cf8" },
  { label: "Profit-first", products: ["TrueProfit", "BeProfit", "Lifetimely"], focus: "Margin tracking. Better than nothing, but no forecasting, no behavioral context, no cash flow.", color: "#fb923c" },
  { label: "Analytics-first", products: ["Peel", "Tydo"], focus: "Cohort and LTV analysis. Strong retention analytics. Expensive. No cash flow or behavioral layer.", color: "#34d399" },
  { label: "Our position", products: ["Financial OS"], focus: "Full-stack financial intelligence. Real CM per SKU + cash flow + behavioral analytics. Priced for growth stage.", color: "#a78bfa" },
];

export default function Competitive() {
  return (
    <div style={{ padding: "36px 40px 60px", maxWidth: 1100, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>
          Competitive Analysis · Market Positioning
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#f8fafc", margin: "0 0 10px", letterSpacing: "-0.02em" }}>
          Competitive Landscape
        </h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: 0, lineHeight: 1.6, maxWidth: 580 }}>
          The Shopify analytics market splits into two camps — marketing-first and profit-first.
          Neither solves the complete financial picture. We occupy uncontested territory.
        </p>
      </div>

      {/* Positioning Map */}
      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
          Market Segments
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          {SEGMENTS.map((seg) => (
            <div
              key={seg.label}
              style={{
                background: seg.label === "Our position" ? `${seg.color}0c` : "rgba(255,255,255,0.02)",
                border: `1px solid ${seg.label === "Our position" ? `${seg.color}30` : "rgba(255,255,255,0.06)"}`,
                borderTop: `3px solid ${seg.color}`,
                borderRadius: 10,
                padding: "16px 18px",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: seg.color, marginBottom: 8 }}>{seg.label}</div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
                {seg.products.map((p) => (
                  <span key={p} style={{ fontSize: 10, color: "#94a3b8", background: "rgba(255,255,255,0.05)", padding: "2px 8px", borderRadius: 4 }}>{p}</span>
                ))}
              </div>
              <p style={{ fontSize: 11, color: "#64748b", lineHeight: 1.6, margin: 0 }}>{seg.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Capability Matrix */}
      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
          Capability Comparison
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "10px 14px", color: "#475569", fontWeight: 600, fontSize: 11, borderBottom: "1px solid rgba(255,255,255,0.07)", width: 200 }}>
                  Capability
                </th>
                {COMPETITORS.map((c) => (
                  <th
                    key={c.name}
                    style={{
                      padding: "10px 12px",
                      textAlign: "center",
                      color: c.highlight ? "#c7d2fe" : "#475569",
                      fontWeight: c.highlight ? 700 : 500,
                      fontSize: 11,
                      borderBottom: `1px solid ${c.highlight ? "rgba(129,140,248,0.3)" : "rgba(255,255,255,0.07)"}`,
                      background: c.highlight ? "rgba(129,140,248,0.05)" : "transparent",
                      borderLeft: c.highlight ? "1px solid rgba(129,140,248,0.15)" : "none",
                      borderRight: c.highlight ? "1px solid rgba(129,140,248,0.15)" : "none",
                      minWidth: 110,
                    }}
                  >
                    <div>{c.name}</div>
                    <div style={{ fontSize: 10, color: c.highlight ? "#818cf8" : "#334155", fontWeight: 500, marginTop: 2 }}>
                      {c.pricing}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITY_MATRIX.map((row, ri) => (
                <tr key={ri} style={{ background: ri % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                  <td style={{ padding: "10px 14px", color: "#94a3b8", fontWeight: 500, borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 12 }}>
                    {row.cap}
                  </td>
                  {row.vals.map((val, ci) => {
                    const cfg = VAL_CONFIG[val] || VAL_CONFIG.none;
                    const isUs = ci === 0;
                    return (
                      <td
                        key={ci}
                        style={{
                          padding: "10px 12px",
                          textAlign: "center",
                          borderBottom: "1px solid rgba(255,255,255,0.04)",
                          background: isUs ? "rgba(129,140,248,0.04)" : "transparent",
                          borderLeft: isUs ? "1px solid rgba(129,140,248,0.1)" : "none",
                          borderRight: isUs ? "1px solid rgba(129,140,248,0.1)" : "none",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            fontSize: 10,
                            fontWeight: 700,
                            color: cfg.color,
                            background: cfg.bg,
                            padding: val === "none" ? "0" : "2px 8px",
                            borderRadius: 4,
                          }}
                        >
                          {cfg.label}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 16, marginTop: 14, flexWrap: "wrap" }}>
          {[["full","Full"], ["advanced","Advanced"], ["partial","Partial"], ["planned","Planned"], ["basic","Basic / Limited"], ["none","Not Available"]].map(([k, l]) => {
            const cfg = VAL_CONFIG[k];
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: "2px 8px", borderRadius: 4 }}>{l}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Gaps */}
      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
          Key Gaps We Fill
        </h2>
        <p style={{ fontSize: 13, color: "#475569", margin: "0 0 20px" }}>
          Critical capabilities missing from every major competitor — this is our wedge.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          {GAPS.map((g) => (
            <div
              key={g.title}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12,
                padding: "18px 20px",
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 10 }}>{g.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>{g.title}</div>
              <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.65, margin: "0 0 12px" }}>{g.desc}</p>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#16a34a", background: "rgba(22,163,74,0.12)", padding: "3px 10px", borderRadius: 4 }}>
                {g.impact}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Comparison */}
      <section>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
          Pricing Positioning
        </h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
          {[
            { name: "BeProfit", price: 25, target: "Basic" },
            { name: "Lifetimely", price: 34, target: "LTV focus" },
            { name: "TrueProfit", price: 35, target: "Margin tracking" },
            { name: "Our Product", price: 49, target: "Full financial OS", highlight: true },
            { name: "Triple Whale", price: 129, target: "Ad attribution" },
            { name: "Peel", price: 499, target: "Analytics suite" },
          ].map((p) => {
            const maxPrice = 499;
            const barH = Math.max(20, (p.price / maxPrice) * 140);
            return (
              <div key={p.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: p.highlight ? "#818cf8" : "#94a3b8", fontFamily: "var(--font-jetbrains), monospace" }}>
                  ${p.price}
                </div>
                <div
                  style={{
                    width: p.highlight ? 68 : 52,
                    height: barH,
                    background: p.highlight ? "linear-gradient(180deg, #818cf8, #4f46e5)" : "rgba(255,255,255,0.06)",
                    borderRadius: "6px 6px 0 0",
                    border: p.highlight ? "1px solid rgba(129,140,248,0.3)" : "none",
                    position: "relative",
                  }}
                >
                  {p.highlight && (
                    <div style={{ position: "absolute", top: -28, left: "50%", transform: "translateX(-50%)", fontSize: 9, fontWeight: 700, color: "#818cf8", whiteSpace: "nowrap", background: "rgba(79,70,229,0.2)", padding: "2px 6px", borderRadius: 4 }}>
                      Best value
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 11, fontWeight: p.highlight ? 700 : 400, color: p.highlight ? "#c7d2fe" : "#475569", textAlign: "center", maxWidth: 70 }}>
                  {p.name}
                </div>
                <div style={{ fontSize: 9, color: "#334155", textAlign: "center", maxWidth: 70 }}>{p.target}</div>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 12, color: "#475569", marginTop: 20, lineHeight: 1.6 }}>
          We're priced above "feature trackers" (BeProfit, TrueProfit) but well below enterprise analytics suites (Peel, Triple Whale at scale).
          The positioning reflects our value: a true financial OS, not just a margin calculator.
        </p>
      </section>
    </div>
  );
}
