"use client";

import { useState, useMemo } from "react";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip as RechartsTip, Cell,
  BarChart, Bar, ReferenceLine,
} from "recharts";
import { PRODUCTS, DAILY } from "@/lib/sampleData";
import { GRID_PROPS, AXIS_PROPS, CHART_COLORS, Tooltip } from "@/lib/chartTheme";

const fmt   = (n) => n >= 1000 ? `$${(n/1000).toFixed(1)}K` : `$${n}`;
const num   = (n) => n.toLocaleString();
const pctOf = (a, b) => ((a / b) * 100).toFixed(1);

const QUADRANT = {
  hero:          { label: "Hero",           color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.25)",  desc: "High margin · High velocity" },
  cashcow:       { label: "Cash Cow",       color: "#38bdf8", bg: "rgba(56,189,248,0.1)",  border: "rgba(56,189,248,0.25)", desc: "Good margin · High velocity" },
  trafficdriver: { label: "Traffic Driver", color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)", desc: "Low margin · Medium velocity" },
  anchor:        { label: "Anchor",         color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)",  desc: "Low margin · Burning cash" },
};

// Custom bubble dot — sized by revenue
function BubbleDot(props) {
  const { cx, cy, payload, selectedId, onClick } = props;
  const r = Math.max(8, Math.sqrt(payload.revenue / 380));
  const q = QUADRANT[payload.quadrant];
  const isSel = selectedId === payload.id;
  return (
    <g onClick={() => onClick(payload)} style={{ cursor: "pointer" }}>
      {isSel && <circle cx={cx} cy={cy} r={r + 6} fill={q.color} opacity={0.12}/>}
      <circle cx={cx} cy={cy} r={r} fill={q.color} opacity={isSel ? 1 : 0.65}
        stroke={isSel ? "#fff" : q.color} strokeWidth={isSel ? 2 : 1}/>
      {isSel && (
        <text x={cx} y={cy - r - 5} textAnchor="middle" fill="#f1f5f9" fontSize={9} fontWeight={700}>
          {payload.name.split(" ")[0]}
        </text>
      )}
    </g>
  );
}

// Scatter tooltip
const ScatterTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const q = QUADRANT[d.quadrant];
  return (
    <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", fontSize: 12, minWidth: 180 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: q.color, background: q.bg, padding: "3px 8px", borderRadius: 5, marginBottom: 8, display: "inline-block" }}>{q.label}</div>
      <div style={{ fontWeight: 700, color: "#f1f5f9", marginBottom: 8, lineHeight: 1.4 }}>{d.name}</div>
      {[["Revenue", fmt(d.revenue)], ["CM1", `${d.cm1Pct}%`], ["CM2", `${d.cm2Pct > 0 ? d.cm2Pct : d.cm2Pct}%`], ["Units", num(d.units)], ["Trend", d.trend]].map(([k, v]) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 3 }}>
          <span style={{ color: "#64748b" }}>{k}</span>
          <span style={{ color: "#f1f5f9", fontFamily: "monospace", fontWeight: 700 }}>{v}</span>
        </div>
      ))}
    </div>
  );
};

// Full margin waterfall for a product
function ProductWaterfall({ p }) {
  const rows = [
    { label: "Revenue",    value: p.revenue, pct: 100,         color: CHART_COLORS.revenue, isResult: true },
    { label: "COGS",       value: p.cogs,    pct: parseFloat(pctOf(p.cogs, p.revenue)),     isMinus: true },
    { label: "Shipping",   value: p.shipping, pct: parseFloat(pctOf(p.shipping, p.revenue)), isMinus: true },
    { label: "Txn Fees",   value: p.fees,    pct: parseFloat(pctOf(p.fees, p.revenue)),     isMinus: true },
    { label: "Returns",    value: p.returns, pct: parseFloat(pctOf(p.returns, p.revenue)),  isMinus: true },
    { label: "CM1",        value: p.cm1,     pct: p.cm1Pct,   color: CHART_COLORS.cm1,     isResult: true },
    { label: "Ad Spend",   value: p.adSpend, pct: parseFloat(pctOf(p.adSpend, p.revenue)),  isMinus: true },
    { label: "CM2",        value: p.cm2,     pct: p.cm2Pct,   color: CHART_COLORS.cm2,     isResult: true },
    { label: "Overheads",  value: p.overheads, pct: parseFloat(pctOf(p.overheads, p.revenue)), isMinus: true },
    { label: "CM3 (Net)",  value: p.cm3,     pct: p.cm3Pct,   color: p.cm3 >= 0 ? CHART_COLORS.profit : "#ef4444", isResult: true },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: r.isResult ? "8px 0" : "3px 0", borderTop: r.isResult ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
          <div style={{ width: 80, flexShrink: 0, fontSize: r.isResult ? 11 : 10, fontWeight: r.isResult ? 700 : 400, color: r.isResult ? "#e2e8f0" : "#475569" }}>
            {r.isMinus ? `− ${r.label}` : r.label}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ height: r.isResult ? 12 : 7, background: r.isMinus ? "rgba(239,68,68,0.28)" : ((r.color || "#64748b") + "50"), borderRadius: 2, width: `${Math.max(2, Math.abs(r.pct))}%`, minWidth: 3 }}/>
          </div>
          <span style={{ fontSize: 10, color: "#334155", width: 34, textAlign: "right" }}>{r.pct.toFixed(1)}%</span>
          <span style={{ fontSize: r.isResult ? 12 : 10, fontWeight: r.isResult ? 700 : 400, color: r.isResult ? (r.color || "#f1f5f9") : "#dc2626", fontFamily: "monospace", width: 72, textAlign: "right" }}>
            {r.isMinus ? `-$${num(r.value)}` : `$${num(r.value)}`}
          </span>
        </div>
      ))}
    </div>
  );
}

// Per-unit economics
function PerUnitRow({ label, value, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <span style={{ fontSize: 12, color: "#64748b" }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: color || "#e2e8f0", fontFamily: "monospace" }}>{value}</span>
    </div>
  );
}

export default function Products() {
  const [selected, setSelected] = useState(PRODUCTS[0]);
  const [sortBy, setSortBy]     = useState("revenue");
  const [compare, setCompare]   = useState(null);
  const [tab, setTab]           = useState("waterfall"); // waterfall | perunit | actions

  const sorted = useMemo(() => [...PRODUCTS].sort((a, b) => {
    if (sortBy === "cm1Pct") return b.cm1Pct - a.cm1Pct;
    return b[sortBy] - a[sortBy];
  }), [sortBy]);

  const scatterData = PRODUCTS.map((p) => ({ ...p, x: p.velocity, y: p.margin }));

  const anchors = PRODUCTS.filter((p) => p.quadrant === "anchor");
  const anchorLoss = anchors.reduce((s, p) => s + Math.max(0, -p.cm2), 0);

  return (
    <div style={{ padding: "24px 32px 60px", maxWidth: 1240, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.02em" }}>Product Profitability</h1>
            <p style={{ fontSize: 12, color: "#475569", margin: 0 }}>Fully-loaded CM1 → CM2 → CM3 per SKU. Bubble size = revenue. Click any product for full breakdown.</p>
          </div>
          {anchorLoss > 0 && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 9, padding: "8px 14px", fontSize: 12 }}>
              <span style={{ color: "#fca5a5", fontWeight: 700 }}>⚠ {anchors.length} Anchor SKU{anchors.length > 1 ? "s" : ""} </span>
              <span style={{ color: "#475569" }}>losing <span style={{ color: "#ef4444", fontWeight: 700 }}>${num(anchorLoss)}/mo</span> after ad spend</span>
            </div>
          )}
        </div>

        {/* Quadrant legend */}
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          {Object.entries(QUADRANT).map(([k, v]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 7, background: v.bg, border: `1px solid ${v.border}`, borderRadius: 7, padding: "5px 11px" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: v.color }}/>
              <span style={{ fontSize: 10, fontWeight: 700, color: v.color }}>{v.label}</span>
              <span style={{ fontSize: 10, color: "#475569" }}>· {v.desc}</span>
            </div>
          ))}
          <div style={{ fontSize: 10, color: "#334155", display: "flex", alignItems: "center", marginLeft: 6 }}>Bubble size = revenue</div>
        </div>
      </div>

      {/* Scatter + Detail Panel */}
      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 16, marginBottom: 16 }}>

        {/* Bubble Scatter */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 3 }}>Heroes & Anchors Matrix</div>
          <div style={{ fontSize: 11, color: "#475569", marginBottom: 8 }}>X = velocity · Y = CM1% · Size = revenue</div>

          {/* Quadrant labels overlay */}
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", top: 0, right: 8, fontSize: 8, fontWeight: 700, color: "#1a3a1a", zIndex: 1 }}>HERO ↑</div>
            <div style={{ position: "absolute", top: 0, left: 8, fontSize: 8, fontWeight: 700, color: "#1a1f3a", zIndex: 1 }}>CASH COW ↑</div>
            <div style={{ position: "absolute", bottom: 28, right: 8, fontSize: 8, fontWeight: 700, color: "#1a1818", zIndex: 1 }}>ANCHOR</div>
            <div style={{ position: "absolute", bottom: 28, left: 8, fontSize: 8, fontWeight: 700, color: "#2a1e0a", zIndex: 1 }}>TRAFFIC DRIVER</div>

            <ResponsiveContainer width="100%" height={280}>
              <ScatterChart margin={{ top: 16, right: 16, left: -10, bottom: 10 }}>
                <CartesianGrid {...GRID_PROPS} vertical/>
                <XAxis dataKey="x" name="Velocity" type="number" domain={[0, 11]} {...AXIS_PROPS}
                  label={{ value: "Sales velocity →", position: "insideBottom", offset: -4, fill: "#1e293b", fontSize: 9 }}/>
                <YAxis dataKey="y" name="CM1 %" type="number" domain={[0, 70]} {...AXIS_PROPS}
                  label={{ value: "CM1% ↑", angle: -90, position: "insideLeft", offset: 10, fill: "#1e293b", fontSize: 9 }}/>
                {/* Divider lines */}
                <ReferenceLine x={5.5} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4"/>
                <ReferenceLine y={35} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4"/>
                <RechartsTip content={<ScatterTip/>}/>
                <Scatter data={scatterData}
                  shape={(props) => <BubbleDot {...props} selectedId={selected?.id} onClick={setSelected}/>}>
                  {scatterData.map((p) => <Cell key={p.id} fill={QUADRANT[p.quadrant].color}/>)}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Product pills list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
            {PRODUCTS.map((p) => {
              const q = QUADRANT[p.quadrant];
              const isSel = selected?.id === p.id;
              return (
                <button key={p.id} onClick={() => setSelected(p)} style={{
                  display: "flex", alignItems: "center", gap: 9, padding: "6px 10px", borderRadius: 7,
                  border: `1px solid ${isSel ? q.border : "transparent"}`,
                  background: isSel ? q.bg : "transparent",
                  cursor: "pointer", transition: "all 0.15s",
                }}>
                  <span style={{ fontSize: 14 }}>{p.image}</span>
                  <span style={{ fontSize: 11, fontWeight: isSel ? 700 : 400, color: isSel ? "#f1f5f9" : "#64748b", flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: q.color, fontFamily: "monospace" }}>{p.cm1Pct}%</span>
                  <span style={{ fontSize: 10, color: p.trend.startsWith("+") ? "#22c55e" : "#ef4444" }}>{p.trend}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Detail Panel */}
        {selected && (() => {
          const q = QUADRANT[selected.quadrant];
          const marginEroding = selected.cm1Pct < selected.lastMonthCm1Pct;
          const erosionPp = (selected.lastMonthCm1Pct - selected.cm1Pct).toFixed(1);
          return (
            <div className="fade-in" style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${q.border}`, borderRadius: 14, padding: "20px 24px", display: "flex", flexDirection: "column" }}>
              {/* Product header */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: 36, lineHeight: 1 }}>{selected.image}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 4 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>{selected.name}</div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: q.color, background: q.bg, border: `1px solid ${q.border}`, padding: "2px 8px", borderRadius: 4 }}>{q.label}</span>
                    {marginEroding && (
                      <span style={{ fontSize: 10, fontWeight: 700, color: "#f59e0b", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", padding: "2px 8px", borderRadius: 4 }}>
                        ↓ {erosionPp}pp margin erosion
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569" }}>SKU: {selected.sku} · {selected.category}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: q.color, fontFamily: "monospace" }}>{selected.cm1Pct}%</div>
                  <div style={{ fontSize: 10, color: "#475569" }}>CM1 margin</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: selected.trend.startsWith("+") ? "#22c55e" : "#ef4444", marginTop: 2 }}>{selected.trend} MoM</div>
                </div>
              </div>

              {/* Quick KPIs */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Revenue", value: fmt(selected.revenue), color: CHART_COLORS.revenue },
                  { label: "Units", value: num(selected.units), color: "#94a3b8" },
                  { label: "CM1", value: `${selected.cm1Pct}%`, color: CHART_COLORS.cm1 },
                  { label: "CM2", value: `${selected.cm2Pct}%`, color: selected.cm2Pct > 0 ? CHART_COLORS.cm2 : "#ef4444" },
                  { label: "CM3", value: `${selected.cm3Pct}%`, color: selected.cm3Pct > 0 ? CHART_COLORS.profit : "#ef4444" },
                ].map((k) => (
                  <div key={k.label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "9px 10px", textAlign: "center" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: k.color, fontFamily: "monospace" }}>{k.value}</div>
                    <div style={{ fontSize: 9, color: "#475569", marginTop: 2, textTransform: "uppercase", letterSpacing: "0.08em" }}>{k.label}</div>
                  </div>
                ))}
              </div>

              {/* Tab selector */}
              <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
                {[["waterfall","Margin Breakdown"],["perunit","Per-Unit Economics"],["actions","Recommended Actions"]].map(([t, l]) => (
                  <button key={t} onClick={() => setTab(t)} style={{
                    padding: "5px 12px", borderRadius: 6, border: "1px solid", fontSize: 11, fontWeight: 600, cursor: "pointer",
                    background: tab === t ? "rgba(129,140,248,0.15)" : "transparent",
                    borderColor: tab === t ? "#818cf8" : "rgba(255,255,255,0.07)",
                    color: tab === t ? "#c7d2fe" : "#475569",
                  }}>{l}</button>
                ))}
              </div>

              {/* Tab: Waterfall */}
              {tab === "waterfall" && (
                <div className="fade-in">
                  <ProductWaterfall p={selected}/>
                </div>
              )}

              {/* Tab: Per-Unit */}
              {tab === "perunit" && (
                <div className="fade-in">
                  <PerUnitRow label="Selling price (avg)"     value={`$${(selected.revenue / selected.units).toFixed(2)}`}/>
                  <PerUnitRow label="COGS per unit"           value={`$${(selected.cogs / selected.units).toFixed(2)}`}     color="#ef4444"/>
                  <PerUnitRow label="Shipping per unit"       value={`$${(selected.shipping / selected.units).toFixed(2)}`} color="#f59e0b"/>
                  <PerUnitRow label="Fees per unit"           value={`$${(selected.fees / selected.units).toFixed(2)}`}     color="#f59e0b"/>
                  <PerUnitRow label="Returns (amortised)"     value={`$${(selected.returns / selected.units).toFixed(2)}`}  color="#f59e0b"/>
                  <PerUnitRow label="CM1 per unit"            value={`$${(selected.cm1 / selected.units).toFixed(2)}`}      color={CHART_COLORS.cm1}/>
                  <PerUnitRow label="Ad spend per unit"       value={`$${(selected.adSpend / selected.units).toFixed(2)}`}  color="#f59e0b"/>
                  <PerUnitRow label="CM2 per unit (after ads)" value={`$${(selected.cm2 / selected.units).toFixed(2)}`}     color={selected.cm2 >= 0 ? CHART_COLORS.cm2 : "#ef4444"}/>
                  <PerUnitRow label="Overheads per unit"      value={`$${(selected.overheads / selected.units).toFixed(2)}`} color="#64748b"/>
                  <PerUnitRow label="Net per unit (CM3)"      value={`$${(selected.cm3 / selected.units).toFixed(2)}`}      color={selected.cm3 >= 0 ? CHART_COLORS.profit : "#ef4444"}/>
                  <div style={{ marginTop: 12, fontSize: 11, color: "#475569" }}>
                    Break-even units at current COGS: <strong style={{ color: "#e2e8f0" }}>{Math.ceil(selected.cogs / (selected.revenue/selected.units - selected.cogs/selected.units))} units/mo</strong>
                  </div>
                </div>
              )}

              {/* Tab: Actions */}
              {tab === "actions" && (
                <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {selected.quadrant === "anchor" && ([
                    { icon: "🛑", action: "Cut ad spend immediately", impact: `Save ~$${num(selected.adSpend)}/mo · Move to organic only`, urgency: "critical" },
                    { icon: "💰", action: `Raise price by $${Math.ceil(Math.abs(selected.cm2)/selected.units + 3)}`, impact: `Would flip CM2 positive — currently losing $${(Math.abs(selected.cm2)/selected.units).toFixed(2)}/unit`, urgency: "high" },
                    { icon: "📦", action: "Renegotiate COGS with supplier", impact: `COGS is ${pctOf(selected.cogs, selected.revenue)}% of revenue — target <40%`, urgency: "medium" },
                    { icon: "🗑", action: "Discontinue SKU if no improvement in 60 days", impact: `Freeing ${fmt(selected.revenue)} revenue won't hurt if CM2 is negative`, urgency: "future" },
                  ])}
                  {selected.quadrant === "hero" && ([
                    { icon: "📈", action: "Increase ad budget 30–50%", impact: `At ${selected.cm1Pct}% CM1, more volume is pure margin accretion`, urgency: "high" },
                    { icon: "🎁", action: "Create bundle with a low-margin SKU", impact: "Bundle hero + traffic driver to lift blended margin", urgency: "medium" },
                    { icon: "📷", action: "Produce more creative assets", impact: "Scale winner by diversifying ad creative to reduce fatigue", urgency: "medium" },
                  ])}
                  {(selected.quadrant === "cashcow" || selected.quadrant === "trafficdriver") && ([
                    { icon: "🏭", action: "Negotiate COGS below " + pctOf(selected.cogs, selected.revenue) + "%", impact: `Current COGS is ${pctOf(selected.cogs, selected.revenue)}% — 5pp improvement = +$${num(Math.round(selected.revenue * 0.05))}/mo CM1`, urgency: "high" },
                    { icon: "🔍", action: "A/B test $5 price increase", impact: "Likely low elasticity — could add significant margin without volume loss", urgency: "medium" },
                    { icon: "📦", action: "Optimise packaging to cut shipping cost", impact: `Shipping at ${pctOf(selected.shipping, selected.revenue)}% — DIM weight reduction could save 15%`, urgency: "medium" },
                  ])}
                  {PRODUCTS.length > 0 && [].map((a) => null)}

                  {/* Render actions based on quadrant */}
                  {(() => {
                    const actions =
                      selected.quadrant === "anchor" ? [
                        { icon: "🛑", action: "Cut ad spend immediately", impact: `Save ~$${num(selected.adSpend)}/mo`, urgency: "critical" },
                        { icon: "💰", action: `Raise price by at least $${Math.ceil(Math.abs(selected.cm2)/selected.units + 3)}`, impact: `Would flip CM2 positive`, urgency: "high" },
                        { icon: "📦", action: "Renegotiate COGS with supplier", impact: `COGS is ${pctOf(selected.cogs, selected.revenue)}% — target <40%`, urgency: "medium" },
                      ] : selected.quadrant === "hero" ? [
                        { icon: "📈", action: "Increase Meta/Google budget 30–50%", impact: `${selected.cm1Pct}% CM1 means more volume = pure margin accretion`, urgency: "high" },
                        { icon: "🎁", action: "Bundle with a lower-margin SKU", impact: "Lift blended margin across the order", urgency: "medium" },
                        { icon: "📷", action: "Produce more ad creative", impact: "Scale winner before creative fatigue sets in", urgency: "medium" },
                      ] : [
                        { icon: "🏭", action: `Negotiate COGS below ${Math.max(25, parseFloat(pctOf(selected.cogs, selected.revenue)) - 5).toFixed(0)}%`, impact: `5pp COGS reduction = +$${num(Math.round(selected.revenue * 0.05))}/mo CM1`, urgency: "high" },
                        { icon: "💲", action: "A/B test $5 price increase", impact: "Likely low elasticity at this margin level", urgency: "medium" },
                        { icon: "📦", action: "Reduce shipping cost via carrier switch", impact: `Shipping at ${pctOf(selected.shipping, selected.revenue)}% of revenue`, urgency: "medium" },
                      ];
                    const urgencyStyle = { critical: { color: "#ef4444", bg: "rgba(239,68,68,0.1)" }, high: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)" }, medium: { color: "#818cf8", bg: "rgba(129,140,248,0.1)" } };
                    return actions.map((a, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 9, padding: "12px 14px" }}>
                        <span style={{ fontSize: 18, flexShrink: 0 }}>{a.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{a.action}</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>{a.impact}</div>
                        </div>
                        <span style={{ fontSize: 9, fontWeight: 700, color: urgencyStyle[a.urgency]?.color, background: urgencyStyle[a.urgency]?.bg, padding: "3px 7px", borderRadius: 4, flexShrink: 0, textTransform: "uppercase" }}>{a.urgency}</span>
                      </div>
                    ));
                  })()}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Leaderboard */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 22px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Product Leaderboard</div>
          <div style={{ display: "flex", gap: 4 }}>
            {[["revenue","Revenue"],["cm1","CM1 $"],["cm1Pct","CM1%"],["units","Units"]].map(([k,l]) => (
              <button key={k} onClick={() => setSortBy(k)} style={{ padding: "4px 10px", borderRadius: 5, border: "1px solid", fontSize: 10, fontWeight: 600, cursor: "pointer", background: sortBy===k?"rgba(129,140,248,0.15)":"transparent", borderColor: sortBy===k?"#818cf8":"rgba(255,255,255,0.07)", color: sortBy===k?"#c7d2fe":"#475569" }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "36px 1fr 90px 80px 70px 70px 160px 90px", padding: "8px 22px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          {["","Product","Revenue","Units","CM1","CM1%","Margin bar","MoM"].map((h) => (
            <div key={h} style={{ fontSize: 9, fontWeight: 700, color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.1em" }}>{h}</div>
          ))}
        </div>
        {sorted.map((p, i) => {
          const q = QUADRANT[p.quadrant];
          const isSel = selected?.id === p.id;
          return (
            <div key={p.id} className="row-hover" onClick={() => setSelected(p)} style={{
              display: "grid", gridTemplateColumns: "36px 1fr 90px 80px 70px 70px 160px 90px",
              padding: "10px 22px", alignItems: "center",
              borderBottom: "1px solid rgba(255,255,255,0.03)",
              background: isSel ? "rgba(129,140,248,0.06)" : "transparent",
              cursor: "pointer",
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#334155", fontFamily: "monospace" }}>#{i+1}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingRight: 10 }}>
                <span style={{ fontSize: 18 }}>{p.image}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 170 }}>{p.name}</div>
                  <span style={{ fontSize: 9, fontWeight: 700, color: q.color, background: q.bg, padding: "1px 5px", borderRadius: 3 }}>{q.label}</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "monospace" }}>{fmt(p.revenue)}</div>
              <div style={{ fontSize: 12, color: "#94a3b8", fontFamily: "monospace" }}>{num(p.units)}</div>
              <div style={{ fontSize: 12, color: CHART_COLORS.cm1, fontFamily: "monospace" }}>{fmt(p.cm1)}</div>
              <div style={{ fontSize: 12, fontWeight: 700, fontFamily: "monospace", color: p.cm1Pct > 50 ? "#22c55e" : p.cm1Pct > 35 ? CHART_COLORS.cm1 : p.cm1Pct > 20 ? "#f59e0b" : "#ef4444" }}>{p.cm1Pct}%</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ flex: 1, height: 7, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${p.cm1Pct}%`, background: p.cm1Pct > 50 ? "#22c55e" : p.cm1Pct > 35 ? CHART_COLORS.cm1 : p.cm1Pct > 20 ? "#f59e0b" : "#ef4444", borderRadius: 3 }}/>
                </div>
                <div style={{ width: 28, height: 7, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.max(0, p.cm2Pct)}%`, background: p.cm2Pct > 20 ? CHART_COLORS.cm2 : "#ef4444", borderRadius: 3 }}/>
                </div>
                <span style={{ fontSize: 9, color: "#334155" }}>CM2</span>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: p.trend.startsWith("+") ? "#22c55e" : "#ef4444" }}>
                {p.trend}
                {p.cm1Pct < p.lastMonthCm1Pct && <span style={{ fontSize: 8, color: "#f59e0b", marginLeft: 4 }}>↓margin</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
