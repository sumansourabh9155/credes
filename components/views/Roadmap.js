"use client";

import { useState } from "react";
import { MODULES, PHASES, PRIORITY_META, EFFORT_META } from "@/lib/data";

function effortWeight(e) {
  return { S: 1, M: 2, L: 3, XL: 5 }[e] || 0;
}

export default function Roadmap() {
  const [expandedPhase, setExpandedPhase] = useState(1);
  const [expandedModule, setExpandedModule] = useState(null);

  return (
    <div style={{ padding: "36px 40px 60px", maxWidth: 1060, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>
          Product Roadmap · 3 Phases · 18 Months
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#f8fafc", margin: "0 0 10px", letterSpacing: "-0.02em" }}>
          Build Plan
        </h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: 0, lineHeight: 1.6, maxWidth: 560 }}>
          Sequenced to prove the core value proposition quickly, then layer on the capabilities
          that differentiate us from every competitor in the market.
        </p>
      </div>

      {/* Timeline phases */}
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {PHASES.map((phase, phIdx) => {
          const isOpen = expandedPhase === phase.number;
          const phModules = MODULES.filter((m) => phase.moduleIds.includes(m.id));
          const phP0 = phModules.reduce((s, m) => s + m.features.filter((f) => f.priority === "P0").length, 0);
          const phP1 = phModules.reduce((s, m) => s + m.features.filter((f) => f.priority === "P1").length, 0);
          const phTotal = phModules.reduce((s, m) => s + m.features.length, 0);
          const devWeeks = phModules.reduce((s, m) => s + m.features.reduce((fs, f) => fs + effortWeight(f.effort), 0), 0);

          return (
            <div key={phase.number} style={{ display: "flex", gap: 0 }}>
              {/* Timeline spine */}
              <div style={{ width: 48, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: isOpen ? phase.color : "rgba(255,255,255,0.06)",
                    border: `2px solid ${isOpen ? phase.color : "rgba(255,255,255,0.1)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 800,
                    color: isOpen ? "#fff" : "#475569",
                    flexShrink: 0,
                    zIndex: 1,
                    transition: "all 0.2s",
                  }}
                >
                  {phase.number}
                </div>
                {phIdx < PHASES.length - 1 && (
                  <div style={{ width: 2, flex: 1, background: "rgba(255,255,255,0.06)", minHeight: 24 }} />
                )}
              </div>

              {/* Phase Card */}
              <div style={{ flex: 1, marginBottom: phIdx < PHASES.length - 1 ? 0 : 0, paddingBottom: 32 }}>
                {/* Phase Header */}
                <div
                  onClick={() => setExpandedPhase(isOpen ? null : phase.number)}
                  style={{
                    background: isOpen ? `${phase.color}0a` : "rgba(255,255,255,0.02)",
                    border: `1px solid ${isOpen ? `${phase.color}30` : "rgba(255,255,255,0.06)"}`,
                    borderRadius: 12,
                    padding: "18px 22px",
                    cursor: "pointer",
                    marginBottom: isOpen ? 16 : 0,
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: phase.color, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                          Phase {phase.number} · {phase.timeframe}
                        </span>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginBottom: 6 }}>{phase.name}</div>
                      <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6 }}>{phase.theme}</p>
                    </div>
                    <div style={{ display: "flex", gap: 10, flexShrink: 0, flexWrap: "wrap", alignItems: "flex-start", justifyContent: "flex-end" }}>
                      <div style={{ textAlign: "center", background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 14px" }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: phase.color, fontFamily: "var(--font-jetbrains), monospace" }}>{phTotal}</div>
                        <div style={{ fontSize: 10, color: "#475569" }}>features</div>
                      </div>
                      <div style={{ textAlign: "center", background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 14px" }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: PRIORITY_META.P0.color, fontFamily: "var(--font-jetbrains), monospace" }}>{phP0}</div>
                        <div style={{ fontSize: 10, color: "#475569" }}>P0 must-have</div>
                      </div>
                      <div style={{ textAlign: "center", background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 14px" }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: "#94a3b8", fontFamily: "var(--font-jetbrains), monospace" }}>{devWeeks}</div>
                        <div style={{ fontSize: 10, color: "#475569" }}>effort pts</div>
                      </div>
                      <span style={{ fontSize: 18, color: "#475569", transform: isOpen ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s", marginTop: 12 }}>▾</span>
                    </div>
                  </div>

                  {/* Module chips always visible */}
                  <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
                    {phModules.map((m) => (
                      <span key={m.id} style={{ fontSize: 11, color: "#94a3b8", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)", padding: "3px 10px", borderRadius: 20, display: "flex", alignItems: "center", gap: 5 }}>
                        {m.icon} {m.title.split(" ").slice(0, 2).join(" ")}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expanded Content */}
                {isOpen && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingLeft: 2 }}>
                    {/* Key Deliverables */}
                    <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: "16px 20px" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: phase.color, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
                        Key Deliverables
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 8 }}>
                        {phase.deliverables.map((d, i) => (
                          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                            <span style={{ color: phase.color, fontSize: 14, flexShrink: 0, marginTop: 1 }}>✓</span>
                            <span style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5 }}>{d}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: 12, color: "#64748b" }}>
                        <span style={{ color: "#94a3b8", fontWeight: 600 }}>Success metric: </span>{phase.successMetric}
                      </div>
                    </div>

                    {/* Module breakdown */}
                    {phModules.map((mod) => {
                      const isModOpen = expandedModule === `${phase.number}-${mod.id}`;
                      const modKey = `${phase.number}-${mod.id}`;
                      const p0features = mod.features.filter((f) => f.priority === "P0");
                      const p1features = mod.features.filter((f) => f.priority === "P1");
                      return (
                        <div
                          key={mod.id}
                          style={{ background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}
                        >
                          <div
                            onClick={() => setExpandedModule(isModOpen ? null : modKey)}
                            style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", cursor: "pointer" }}
                          >
                            <span style={{ fontSize: 20 }}>{mod.icon}</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{mod.title}</div>
                              <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{mod.description.slice(0, 80)}…</div>
                            </div>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                              <span style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_META.P0.color, background: `${PRIORITY_META.P0.color}15`, padding: "2px 8px", borderRadius: 4 }}>
                                {p0features.length} P0
                              </span>
                              <span style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_META.P1.color, background: `${PRIORITY_META.P1.color}15`, padding: "2px 8px", borderRadius: 4 }}>
                                {p1features.length} P1
                              </span>
                              <span style={{ fontSize: 10, color: "#475569" }}>{mod.features.length} total</span>
                              <span style={{ fontSize: 12, color: "#334155", transform: isModOpen ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▾</span>
                            </div>
                          </div>

                          {isModOpen && (
                            <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "12px 18px" }}>
                              {p0features.length > 0 && (
                                <div style={{ marginBottom: 12 }}>
                                  <div style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_META.P0.color, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                                    P0 — Must Have ({p0features.length})
                                  </div>
                                  {p0features.map((f, i) => (
                                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                                      <span style={{ color: PRIORITY_META.P0.color, fontSize: 10, flexShrink: 0, marginTop: 3 }}>●</span>
                                      <div>
                                        <span style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{f.name}</span>
                                        <span style={{ fontSize: 10, color: EFFORT_META[f.effort].color, marginLeft: 8 }}>{f.effort} effort</span>
                                        <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.5, marginTop: 2 }}>{f.desc}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {p1features.length > 0 && (
                                <div>
                                  <div style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_META.P1.color, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                                    P1 — Should Have ({p1features.length})
                                  </div>
                                  {p1features.map((f, i) => (
                                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 5 }}>
                                      <span style={{ color: PRIORITY_META.P1.color, fontSize: 10, flexShrink: 0, marginTop: 3 }}>●</span>
                                      <span style={{ fontSize: 12, color: "#94a3b8" }}>{f.name} <span style={{ fontSize: 10, color: "#334155" }}>({f.effort} effort)</span></span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
