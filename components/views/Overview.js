"use client";

import { MODULES, PILLARS, PHASES, PRIORITY_META, EFFORT_META } from "@/lib/data";

const totalFeatures = MODULES.reduce((s, m) => s + m.features.length, 0);
const byCounts = (p) => MODULES.reduce((s, m) => s + m.features.filter((f) => f.priority === p).length, 0);
const byEffort = (e) => MODULES.flatMap((m) => m.features).filter((f) => f.effort === e).length;

function StatCard({ value, label, sub, color = "#818cf8" }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 12,
        padding: "18px 22px",
        flex: 1,
        minWidth: 130,
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700, color, fontFamily: "var(--font-jetbrains), monospace", lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginTop: 6 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function PriorityBar({ module }) {
  const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
  module.features.forEach((f) => counts[f.priority]++);
  const total = module.features.length;
  return (
    <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", gap: 1 }}>
      {["P0", "P1", "P2", "P3"].map((p) => {
        const w = (counts[p] / total) * 100;
        if (!counts[p]) return null;
        return (
          <div
            key={p}
            title={`${PRIORITY_META[p].label}: ${counts[p]}`}
            style={{ width: `${w}%`, background: PRIORITY_META[p].color, opacity: 0.85 }}
          />
        );
      })}
    </div>
  );
}

export default function Overview() {
  const p0 = byCounts("P0"), p1 = byCounts("P1"), p2 = byCounts("P2"), p3 = byCounts("P3");

  return (
    <div style={{ padding: "36px 40px 60px", maxWidth: 1100, margin: "0 auto" }}>

      {/* Hero */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12 }}>
          Product Requirements · MVP Scope
        </div>
        <h1 style={{ fontSize: 38, fontWeight: 800, color: "#f8fafc", margin: "0 0 12px", letterSpacing: "-0.03em", lineHeight: 1.15 }}>
          Ecommerce<br />
          <span style={{ background: "linear-gradient(90deg, #818cf8, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Financial OS
          </span>
        </h1>
        <p style={{ fontSize: 16, color: "#94a3b8", margin: 0, lineHeight: 1.7, maxWidth: 620 }}>
          The indispensable financial operating system for every scaling Shopify merchant.
          One platform replacing spreadsheets, profit trackers, and disconnected analytics tools —
          with real-time SKU-level margins, cash runway, and behavioral intelligence built in.
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          {["Target: $500K–$10M Shopify merchants", "Starting at $49/mo", "Shopify App Store distribution", "$2B+ addressable market"].map((tag) => (
            <span key={tag} style={{ fontSize: 12, color: "#64748b", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", padding: "5px 12px", borderRadius: 20 }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: "flex", gap: 14, marginBottom: 48, flexWrap: "wrap" }}>
        <StatCard value={totalFeatures} label="Total Features" sub={`${MODULES.length} modules · 3 phases`} color="#818cf8" />
        <StatCard value={p0} label="Must Have (P0)" sub="Ship-blocking — core product" color={PRIORITY_META.P0.color} />
        <StatCard value={p1} label="Should Have (P1)" sub="Competitive differentiators" color={PRIORITY_META.P1.color} />
        <StatCard value={p2 + p3} label="Later Phases" sub="P2 nice-to-have + P3 future" color="#64748b" />
      </div>

      {/* Value Pillars */}
      <section style={{ marginBottom: 52 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>
          Four Core Value Pillars
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {PILLARS.map((p) => (
            <div
              key={p.title}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderTop: `3px solid ${p.color}`,
                borderRadius: 12,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 10 }}>{p.icon}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>{p.title}</div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12 }}>{p.desc}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: p.color, background: `${p.color}15`, padding: "4px 10px", borderRadius: 4, display: "inline-block" }}>
                {p.metric}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Priority Distribution */}
      <section style={{ marginBottom: 52 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
          Feature Priority Distribution
        </h2>
        <p style={{ fontSize: 13, color: "#475569", marginBottom: 20, marginTop: 0 }}>
          How features are distributed across the 4 priority tiers. P0 features define the MVP; P1 defines the competitive moat.
        </p>

        {/* Legend */}
        <div style={{ display: "flex", gap: 20, marginBottom: 20, flexWrap: "wrap" }}>
          {(["P0","P1","P2","P3"]).map((p) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: PRIORITY_META[p].color }} />
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                <strong style={{ color: PRIORITY_META[p].color }}>{p}</strong> {PRIORITY_META[p].label} ({byCounts(p)})
              </span>
            </div>
          ))}
        </div>

        {/* Per-module bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {MODULES.map((m) => {
            const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
            m.features.forEach((f) => counts[f.priority]++);
            return (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 220, flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14 }}>{m.icon}</span>
                  <span style={{ fontSize: 12, color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {m.title.replace("& ", "& ").split(" ").slice(0, 3).join(" ")}
                  </span>
                </div>
                <div style={{ flex: 1, display: "flex", gap: 2, height: 20, borderRadius: 4, overflow: "hidden", background: "rgba(255,255,255,0.03)" }}>
                  {["P0","P1","P2","P3"].map((p) => {
                    if (!counts[p]) return null;
                    const w = (counts[p] / m.features.length) * 100;
                    return (
                      <div
                        key={p}
                        title={`${PRIORITY_META[p].label}: ${counts[p]} features`}
                        style={{ width: `${w}%`, background: PRIORITY_META[p].color, opacity: 0.8, display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        {counts[p] > 1 && <span style={{ fontSize: 9, color: "rgba(255,255,255,0.9)", fontWeight: 700 }}>{counts[p]}</span>}
                      </div>
                    );
                  })}
                </div>
                <div style={{ fontSize: 11, color: "#475569", width: 40, textAlign: "right", flexShrink: 0 }}>
                  {m.features.length}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Effort Overview */}
      <section style={{ marginBottom: 52 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>
          Build Effort Breakdown
        </h2>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {["S","M","L","XL"].map((e) => {
            const count = byEffort(e);
            const meta = EFFORT_META[e];
            return (
              <div key={e} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "16px 20px", flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: meta.color, fontFamily: "var(--font-jetbrains), monospace" }}>{count}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginTop: 4 }}>{meta.label}</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{meta.detail}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Phase Overview */}
      <section>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: "#475569", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>
          Build Phases at a Glance
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {PHASES.map((ph) => {
            const phModules = MODULES.filter((m) => ph.moduleIds.includes(m.id));
            const phP0 = phModules.reduce((s, m) => s + m.features.filter((f) => f.priority === "P0").length, 0);
            const phTotal = phModules.reduce((s, m) => s + m.features.length, 0);
            return (
              <div key={ph.number} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "20px 22px", borderTop: `3px solid ${ph.color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: ph.color, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Phase {ph.number} · {ph.timeframe}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginTop: 4 }}>{ph.name}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: ph.color, fontFamily: "var(--font-jetbrains), monospace" }}>{phTotal}</div>
                    <div style={{ fontSize: 10, color: "#475569" }}>features</div>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, margin: "0 0 14px" }}>{ph.theme}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {phModules.map((m) => (
                    <span key={m.id} style={{ fontSize: 10, color: "#94a3b8", background: "rgba(255,255,255,0.05)", padding: "3px 8px", borderRadius: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      {m.icon} {m.title.split(" ").slice(0, 2).join(" ")}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 12 }}>
                  <span style={{ fontSize: 11, color: PRIORITY_META.P0.color }}>{phP0} P0 must-haves</span>
                  <span style={{ fontSize: 11, color: "#475569" }}>· {ph.moduleIds.length} modules</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
