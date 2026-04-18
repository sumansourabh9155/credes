"use client";

import { useState, useMemo } from "react";
import { MODULES, PRIORITY_META, EFFORT_META } from "@/lib/data";

export default function FeatureMap() {
  const [activeModule, setActiveModule] = useState("ALL");
  const [activePriority, setActivePriority] = useState("ALL");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(null);

  const allFeatures = useMemo(() => MODULES.flatMap((m) => m.features.map((f) => ({ ...f, moduleId: m.id, moduleIcon: m.icon, moduleTitle: m.title }))), []);

  const priorityCounts = useMemo(() => {
    const base = activeModule === "ALL" ? allFeatures : MODULES.find((m) => m.id === activeModule)?.features || [];
    return {
      ALL: base.length,
      P0: base.filter((f) => f.priority === "P0").length,
      P1: base.filter((f) => f.priority === "P1").length,
      P2: base.filter((f) => f.priority === "P2").length,
      P3: base.filter((f) => f.priority === "P3").length,
    };
  }, [activeModule, allFeatures]);

  const moduleFilteredCounts = useMemo(() => {
    return MODULES.reduce((acc, m) => {
      const filtered = m.features.filter((f) => {
        const matchP = activePriority === "ALL" || f.priority === activePriority;
        const matchQ = !search || f.name.toLowerCase().includes(search.toLowerCase()) || f.desc.toLowerCase().includes(search.toLowerCase());
        return matchP && matchQ;
      });
      acc[m.id] = filtered.length;
      return acc;
    }, {});
  }, [activePriority, search]);

  const displayModules = useMemo(() => {
    const mods = activeModule === "ALL" ? MODULES : MODULES.filter((m) => m.id === activeModule);
    return mods
      .map((m) => ({
        ...m,
        visibleFeatures: m.features.filter((f) => {
          const matchP = activePriority === "ALL" || f.priority === activePriority;
          const matchQ = !search || f.name.toLowerCase().includes(search.toLowerCase()) || f.desc.toLowerCase().includes(search.toLowerCase());
          return matchP && matchQ;
        }),
      }))
      .filter((m) => m.visibleFeatures.length > 0);
  }, [activeModule, activePriority, search]);

  const totalVisible = displayModules.reduce((s, m) => s + m.visibleFeatures.length, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>

      {/* Top Bar — Priority Tabs */}
      <div style={{ background: "#080d16", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0 28px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, paddingTop: 16, paddingBottom: 0, borderBottom: "none" }}>
          {[
            { id: "ALL", label: "All Features" },
            { id: "P0", label: "Must Have" },
            { id: "P1", label: "Should Have" },
            { id: "P2", label: "Nice to Have" },
            { id: "P3", label: "Future" },
          ].map(({ id, label }) => {
            const isActive = activePriority === id;
            const color = id === "ALL" ? "#818cf8" : PRIORITY_META[id].color;
            const count = priorityCounts[id];
            return (
              <button
                key={id}
                onClick={() => { setActivePriority(id); setExpanded(null); }}
                style={{
                  padding: "11px 18px",
                  border: "none",
                  borderBottom: isActive ? `2px solid ${color}` : "2px solid transparent",
                  background: "transparent",
                  cursor: "pointer",
                  color: isActive ? color : "#475569",
                  fontWeight: isActive ? 700 : 500,
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  transition: "all 0.15s",
                  borderRadius: 0,
                  marginBottom: -1,
                }}
              >
                {id !== "ALL" && (
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: isActive ? color : "#334155", display: "inline-block", flexShrink: 0 }} />
                )}
                {label}
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: isActive ? color : "#334155",
                    background: isActive ? `${color}18` : "rgba(255,255,255,0.04)",
                    padding: "2px 6px",
                    borderRadius: 4,
                    fontFamily: "var(--font-jetbrains), monospace",
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {/* Search */}
          <div style={{ marginLeft: "auto", paddingBottom: 8 }}>
            <input
              type="text"
              placeholder="Search features..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setExpanded(null); }}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.09)",
                background: "rgba(255,255,255,0.04)",
                color: "#e2e8f0",
                fontSize: 12,
                width: 200,
                outline: "none",
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Module Sidebar */}
        <div
          style={{
            width: 240,
            flexShrink: 0,
            borderRight: "1px solid rgba(255,255,255,0.06)",
            overflowY: "auto",
            background: "rgba(255,255,255,0.01)",
            padding: "12px 8px",
          }}
        >
          <div style={{ fontSize: 9, fontWeight: 700, color: "#334155", letterSpacing: "0.12em", textTransform: "uppercase", padding: "4px 10px 8px" }}>
            MODULES
          </div>

          <button
            onClick={() => { setActiveModule("ALL"); setExpanded(null); }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              padding: "9px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              marginBottom: 4,
              background: activeModule === "ALL" ? "rgba(129,140,248,0.1)" : "transparent",
              borderLeft: activeModule === "ALL" ? "2px solid #818cf8" : "2px solid transparent",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: activeModule === "ALL" ? 700 : 500, color: activeModule === "ALL" ? "#c7d2fe" : "#64748b" }}>
              All Modules
            </span>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#64748b", fontFamily: "var(--font-jetbrains), monospace" }}>
              {totalVisible}
            </span>
          </button>

          {MODULES.map((m) => {
            const isActive = activeModule === m.id;
            const count = moduleFilteredCounts[m.id];
            return (
              <button
                key={m.id}
                onClick={() => { setActiveModule(m.id); setExpanded(null); }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  marginBottom: 2,
                  background: isActive ? "rgba(129,140,248,0.1)" : "transparent",
                  borderLeft: isActive ? "2px solid #818cf8" : "2px solid transparent",
                  opacity: count === 0 ? 0.35 : 1,
                }}
              >
                <span style={{ fontSize: 15, flexShrink: 0 }}>{m.icon}</span>
                <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? "#c7d2fe" : "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {m.title}
                  </div>
                  <div style={{ fontSize: 10, color: "#334155", marginTop: 1 }}>Phase {m.phase}</div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: count > 0 ? "#64748b" : "#1e293b", fontFamily: "var(--font-jetbrains), monospace", flexShrink: 0 }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feature List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px 40px" }}>
          {/* Status bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 12, color: "#475569" }}>
              Showing <strong style={{ color: "#94a3b8" }}>{totalVisible}</strong> features
              {activePriority !== "ALL" && (
                <> · <span style={{ color: PRIORITY_META[activePriority].color }}>{PRIORITY_META[activePriority].label}</span></>
              )}
              {search && <> · matching "<span style={{ color: "#94a3b8" }}>{search}</span>"</>}
            </span>
            {(activePriority !== "ALL" || search) && (
              <button
                onClick={() => { setActivePriority("ALL"); setSearch(""); }}
                style={{ fontSize: 11, color: "#475569", background: "none", border: "none", cursor: "pointer", padding: 0, textDecoration: "underline" }}
              >
                Clear filters
              </button>
            )}
          </div>

          {displayModules.map((mod) => (
            <div key={mod.id} style={{ marginBottom: 32 }}>
              {/* Module Header (only in ALL mode) */}
              {activeModule === "ALL" && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span style={{ fontSize: 18 }}>{mod.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0" }}>{mod.title}</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{mod.description}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: mod.tagColor, background: `${mod.tagColor}15`, padding: "3px 8px", borderRadius: 4 }}>
                    Phase {mod.phase}
                  </span>
                  <span style={{ fontSize: 12, color: "#475569", fontFamily: "var(--font-jetbrains), monospace" }}>
                    {mod.visibleFeatures.length} shown
                  </span>
                </div>
              )}

              {/* Single Module Header */}
              {activeModule !== "ALL" && (
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "18px 22px", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <span style={{ fontSize: 28 }}>{mod.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>{mod.title}</h2>
                        <span style={{ fontSize: 10, fontWeight: 700, color: mod.tagColor, background: `${mod.tagColor}20`, padding: "3px 8px", borderRadius: 4 }}>{mod.tag}</span>
                        <span style={{ fontSize: 10, color: "#475569" }}>Phase {mod.phase}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "#94a3b8", margin: "6px 0 0", lineHeight: 1.6 }}>{mod.description}</p>
                    </div>
                  </div>
                  {/* Priority breakdown */}
                  <div style={{ display: "flex", gap: 14, marginTop: 14, flexWrap: "wrap" }}>
                    {["P0","P1","P2","P3"].map((p) => {
                      const c = mod.features.filter((f) => f.priority === p).length;
                      if (!c) return null;
                      return (
                        <div key={p} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: PRIORITY_META[p].color }} />
                          <span style={{ fontSize: 11, color: "#64748b" }}>{PRIORITY_META[p].label}: <strong style={{ color: "#94a3b8" }}>{c}</strong></span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Features */}
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {mod.visibleFeatures.map((f, i) => {
                  const key = `${mod.id}-${i}`;
                  const isExp = expanded === key;
                  const pm = PRIORITY_META[f.priority];
                  const em = EFFORT_META[f.effort];
                  return (
                    <div
                      key={key}
                      onClick={() => setExpanded(isExp ? null : key)}
                      style={{
                        background: isExp ? "rgba(129,140,248,0.05)" : "rgba(255,255,255,0.015)",
                        border: `1px solid ${isExp ? "rgba(129,140,248,0.2)" : "rgba(255,255,255,0.04)"}`,
                        borderLeft: `3px solid ${pm.color}`,
                        borderRadius: "0 10px 10px 0",
                        padding: "12px 16px",
                        cursor: "pointer",
                        transition: "all 0.12s",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{f.name}</span>
                        </div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, color: pm.color, background: pm.bg, padding: "2px 8px", borderRadius: 4 }}>
                            {f.priority} · {pm.shortLabel}
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: em.color, background: `${em.color}12`, padding: "2px 8px", borderRadius: 4 }}>
                            {f.effort} · {em.label}
                          </span>
                          <span style={{ fontSize: 12, color: "#334155", transform: isExp ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▾</span>
                        </div>
                      </div>
                      {isExp && (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.65, margin: "0 0 8px" }}>{f.desc}</p>
                          <div style={{ fontSize: 11, color: "#64748b" }}>
                            Effort: <strong style={{ color: em.color }}>{em.label} ({em.detail})</strong>
                            <span style={{ marginLeft: 16 }}>Priority: <strong style={{ color: pm.color }}>{pm.label}</strong></span>
                          </div>
                          {f.priority === "P0" && (
                            <div style={{ marginTop: 8, fontSize: 11, color: "#dc2626", background: "rgba(220,38,38,0.08)", padding: "4px 10px", borderRadius: 4, display: "inline-block" }}>
                              ⚡ Ship-blocking — MVP requires this
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {displayModules.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#334155" }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#475569", marginBottom: 6 }}>No features match</div>
              <div style={{ fontSize: 12, color: "#334155" }}>Try a different filter or clear the search</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
