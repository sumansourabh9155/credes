"use client";

import { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTip,
  ResponsiveContainer, BarChart, Bar, ReferenceLine,
} from "recharts";
import { STORE, DAILY, THIS_MONTH, LAST_MONTH, MONTHLY, RECENT_ORDERS, INSIGHTS } from "@/lib/sampleData";
import { GRID_PROPS, AXIS_PROPS, YAXIS_MONEY, CHART_COLORS, Tooltip } from "@/lib/chartTheme";

const fmt  = (n) => n >= 1000 ? `$${(n/1000).toFixed(1)}K` : `$${n}`;
const num  = (n) => n.toLocaleString();
const pct  = (a, b) => (((a - b) / Math.abs(b)) * 100).toFixed(1);
const pctOf= (a, b) => ((a / b) * 100).toFixed(1);

// ── Sparkline inside KPI card ────────────────────────────────────────────────
function Sparkline({ data, dataKey, color, negative }) {
  const id = `sg-${dataKey}`;
  return (
    <ResponsiveContainer width="100%" height={44}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="10%" stopColor={color} stopOpacity={0.35}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5}
          fill={`url(#${id})`} dot={false} isAnimationActive={false}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, delta, deltaBase, sparkData, sparkKey, color }) {
  const up = parseFloat(delta) >= 0;
  return (
    <div className="card-hover" style={{
      background: "rgba(255,255,255,0.028)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 14, padding: "18px 20px 14px", flex: 1, minWidth: 170,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: "monospace", letterSpacing: "-0.03em", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: "#334155", marginTop: 5, lineHeight: 1.4 }}>{sub}</div>
      <div style={{ flex: 1, marginTop: 8, marginBottom: 4 }}>
        <Sparkline data={sparkData} dataKey={sparkKey} color={color} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 5,
          color: up ? "#22c55e" : "#ef4444",
          background: up ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
        }}>{up ? "▲" : "▼"} {Math.abs(delta)}%</span>
        <span style={{ fontSize: 10, color: "#1e293b" }}>vs {deltaBase}</span>
      </div>
    </div>
  );
}

// ── Margin Waterfall ──────────────────────────────────────────────────────────
function WaterfallRow({ label, value, pctOfRev, color, isMinus, isResult, monthDelta }) {
  const bw = Math.max(2, Math.abs(pctOfRev));
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: isResult ? "9px 0" : "4px 0",
      borderTop: isResult ? "1px solid rgba(255,255,255,0.055)" : "none",
    }}>
      <div style={{ width: 170, flexShrink: 0, fontSize: isResult ? 12 : 11, fontWeight: isResult ? 700 : 400, color: isResult ? "#e2e8f0" : "#475569" }}>
        {isMinus ? `− ${label}` : label}
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: `${bw}%`, height: isResult ? 14 : 8, background: isMinus ? "rgba(239,68,68,0.3)" : (color + "70"), borderRadius: 3, minWidth: 3 }} />
        <span style={{ fontSize: 10, color: "#334155" }}>{pctOfRev.toFixed(1)}%</span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
        {monthDelta != null && (
          <span style={{ fontSize: 9, fontWeight: 700, color: (isMinus ? monthDelta < 0 : monthDelta > 0) ? "#22c55e" : "#ef4444", background: (isMinus ? monthDelta < 0 : monthDelta > 0) ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", padding: "1px 5px", borderRadius: 3 }}>
            {monthDelta > 0 ? "+" : ""}{monthDelta.toFixed(1)}pp
          </span>
        )}
        <div style={{ width: 80, textAlign: "right", fontSize: isResult ? 13 : 11, fontWeight: isResult ? 700 : 400, color: isResult ? (color || "#f1f5f9") : isMinus ? "#ef4444" : "#64748b", fontFamily: "monospace" }}>
          {isMinus ? `-$${num(value)}` : `$${num(value)}`}
        </div>
      </div>
    </div>
  );
}

// ── Severity config ───────────────────────────────────────────────────────────
const SEV = {
  critical:    { bg: "rgba(239,68,68,0.07)",   border: "rgba(239,68,68,0.22)",   dot: "#ef4444", label: "Critical" },
  warning:     { bg: "rgba(245,158,11,0.07)",  border: "rgba(245,158,11,0.22)",  dot: "#f59e0b", label: "Warning" },
  opportunity: { bg: "rgba(34,197,94,0.07)",   border: "rgba(34,197,94,0.2)",    dot: "#22c55e", label: "Opportunity" },
  info:        { bg: "rgba(129,140,248,0.07)", border: "rgba(129,140,248,0.18)", dot: "#818cf8", label: "Info" },
  positive:    { bg: "rgba(34,197,94,0.06)",   border: "rgba(34,197,94,0.18)",   dot: "#22c55e", label: "Positive" },
};

const CHAN_COLOR = { Shopify: "#6366f1", Amazon: "#fb923c", TikTok: "#f43f5e" };

export default function Dashboard() {
  const [period, setPeriod]     = useState("30d");
  const [overlay, setOverlay]   = useState(["rev", "netProfit"]);
  const [expandedIns, setExpandedIns] = useState(null);

  const days     = period === "7d" ? DAILY.slice(-7) : period === "14d" ? DAILY.slice(-14) : DAILY.slice(-30);
  const spark7   = DAILY.slice(-7);
  const tm       = THIS_MONTH, lm = LAST_MONTH;

  const criticalCount = INSIGHTS.filter((i) => i.severity === "critical").length;

  const toggleOverlay = (key) =>
    setOverlay((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);

  const OVERLAYS = [
    { key: "rev",       name: "Revenue",    color: CHART_COLORS.revenue },
    { key: "cm1",       name: "CM1",        color: CHART_COLORS.cm1 },
    { key: "cm2",       name: "CM2",        color: CHART_COLORS.cm2 },
    { key: "netProfit", name: "Net Profit", color: CHART_COLORS.profit },
  ];

  // Waterfall delta vs last month (pp)
  const lmCm1Pct  = parseFloat(pctOf(lm.cm1, lm.revenue));
  const tmCm1Pct  = parseFloat(pctOf(tm.cm1, tm.revenue));
  const lmCm2Pct  = parseFloat(pctOf(lm.cm2, lm.revenue));
  const tmCm2Pct  = parseFloat(pctOf(tm.cm2, tm.revenue));
  const lmNetPct  = parseFloat(pctOf(lm.netProfit, lm.revenue));
  const tmNetPct  = parseFloat(pctOf(tm.netProfit, tm.revenue));

  return (
    <div style={{ padding: "24px 32px 60px", maxWidth: 1240, margin: "0 auto" }}>

      {/* Page Header -------------------------------------------------------- */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg, #0ea5e9, #6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🌊</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#f8fafc", letterSpacing: "-0.01em" }}>{STORE.name}</div>
            <div style={{ fontSize: 11, color: "#334155", marginTop: 1 }}>
              Shopify · {STORE.shopifyUrl} ·{" "}
              <span style={{ color: "#22c55e" }}>● synced just now</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {criticalCount > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "5px 12px" }}>
              <span style={{ fontSize: 12 }}>⚠️</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#fca5a5" }}>{criticalCount} critical issue{criticalCount > 1 ? "s" : ""}</span>
            </div>
          )}
          {["7d","14d","30d"].map((p) => (
            <button key={p} onClick={() => setPeriod(p)} style={{
              padding: "6px 14px", borderRadius: 7, border: "1px solid", fontSize: 11, fontWeight: 600, cursor: "pointer",
              background: period === p ? "rgba(129,140,248,0.15)" : "transparent",
              borderColor: period === p ? "#818cf8" : "rgba(255,255,255,0.07)",
              color: period === p ? "#c7d2fe" : "#475569",
              transition: "all 0.15s",
            }}>
              {p === "7d" ? "7 days" : p === "14d" ? "14 days" : "30 days"}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards with Sparklines ------------------------------------------ */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        <KpiCard label="Revenue" value={fmt(tm.revenue)} sub={`${num(tm.orders)} orders · AOV $${Math.round(tm.revenue/tm.orders)}`} delta={pct(tm.revenue, lm.revenue)} deltaBase={fmt(lm.revenue)} sparkData={spark7} sparkKey="rev" color={CHART_COLORS.revenue} />
        <KpiCard label="CM1 — After COGS & Ops" value={fmt(tm.cm1)} sub={`${pctOf(tm.cm1, tm.revenue)}% of revenue · vs ${pctOf(lm.cm1,lm.revenue)}% last mo`} delta={pct(tm.cm1, lm.cm1)} deltaBase={fmt(lm.cm1)} sparkData={spark7} sparkKey="cm1" color={CHART_COLORS.cm1} />
        <KpiCard label="CM2 — After Ad Spend" value={fmt(tm.cm2)} sub={`${pctOf(tm.cm2, tm.revenue)}% margin · $${num(tm.adSpend)} in ads`} delta={pct(tm.cm2, lm.cm2)} deltaBase={fmt(lm.cm2)} sparkData={spark7} sparkKey="cm2" color={CHART_COLORS.cm2} />
        <KpiCard label="Net Profit" value={fmt(tm.netProfit)} sub={`${pctOf(tm.netProfit, tm.revenue)}% net margin`} delta={pct(tm.netProfit, lm.netProfit)} deltaBase={fmt(lm.netProfit)} sparkData={spark7} sparkKey="netProfit" color={CHART_COLORS.profit} />
      </div>

      {/* Revenue Chart + Margin Waterfall ----------------------------------- */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 16, marginBottom: 16 }}>

        {/* Revenue Chart */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Performance — Last {period}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Daily. Toggle metrics below.</div>
            </div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
              {OVERLAYS.map(({ key, name, color }) => {
                const active = overlay.includes(key);
                return (
                  <button key={key} onClick={() => toggleOverlay(key)} style={{
                    padding: "4px 10px", borderRadius: 5, border: "1px solid", fontSize: 10, fontWeight: 700, cursor: "pointer",
                    background: active ? `${color}18` : "transparent",
                    borderColor: active ? color : "rgba(255,255,255,0.07)",
                    color: active ? color : "#334155",
                    transition: "all 0.15s",
                  }}>{name}</button>
                );
              })}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={days} margin={{ top: 5, right: 6, left: 0, bottom: 0 }}>
              <defs>
                {OVERLAYS.map(({ key, color }) => (
                  <linearGradient key={key} id={`g-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.22}/>
                    <stop offset="95%" stopColor={color} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="date" {...AXIS_PROPS} interval={period === "7d" ? 0 : period === "14d" ? 1 : 5}/>
              <YAxis {...YAXIS_MONEY}/>
              <RechartsTip content={<Tooltip moneyKeys={["rev","cm1","cm2","netProfit"]}/>}/>
              {OVERLAYS.map(({ key, name, color }) =>
                overlay.includes(key) ? (
                  <Area key={key} type="monotone" dataKey={key} name={name} stroke={color} strokeWidth={2} fill={`url(#g-${key})`} dot={false}/>
                ) : null
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Margin Waterfall */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Margin Waterfall</div>
            <span style={{ fontSize: 10, color: "#334155", background: "rgba(255,255,255,0.04)", padding: "3px 8px", borderRadius: 4 }}>pp = percentage point vs last month</span>
          </div>
          <div style={{ fontSize: 11, color: "#475569", marginBottom: 14 }}>How each cost layer erodes $1 of revenue</div>

          <WaterfallRow label="Revenue" value={tm.revenue} pctOfRev={100} color={CHART_COLORS.revenue} isResult />
          <WaterfallRow label="COGS"    value={tm.cogs}    pctOfRev={parseFloat(pctOf(tm.cogs, tm.revenue))}     isMinus monthDelta={parseFloat(pctOf(tm.cogs, tm.revenue)) - parseFloat(pctOf(lm.cogs, lm.revenue))}/>
          <WaterfallRow label="Shipping" value={tm.shipping} pctOfRev={parseFloat(pctOf(tm.shipping, tm.revenue))} isMinus monthDelta={parseFloat(pctOf(tm.shipping, tm.revenue)) - parseFloat(pctOf(lm.shipping, lm.revenue))}/>
          <WaterfallRow label="Txn Fees" value={tm.fees}   pctOfRev={parseFloat(pctOf(tm.fees, tm.revenue))}     isMinus monthDelta={null}/>
          <WaterfallRow label="Returns"  value={tm.returns} pctOfRev={parseFloat(pctOf(tm.returns, tm.revenue))}  isMinus monthDelta={parseFloat(pctOf(tm.returns, tm.revenue)) - parseFloat(pctOf(lm.returns, lm.revenue))}/>
          <WaterfallRow label="CM1" value={tm.cm1} pctOfRev={parseFloat(pctOf(tm.cm1, tm.revenue))} color={CHART_COLORS.cm1} isResult monthDelta={tmCm1Pct - lmCm1Pct}/>
          <WaterfallRow label="Ad Spend" value={tm.adSpend} pctOfRev={parseFloat(pctOf(tm.adSpend, tm.revenue))} isMinus monthDelta={parseFloat(pctOf(tm.adSpend, tm.revenue)) - parseFloat(pctOf(lm.adSpend, lm.revenue))}/>
          <WaterfallRow label="CM2" value={tm.cm2} pctOfRev={parseFloat(pctOf(tm.cm2, tm.revenue))} color={CHART_COLORS.cm2} isResult monthDelta={tmCm2Pct - lmCm2Pct}/>
          <WaterfallRow label="Overheads" value={tm.overheads} pctOfRev={parseFloat(pctOf(tm.overheads, tm.revenue))} isMinus monthDelta={null}/>
          <WaterfallRow label="Net Profit" value={tm.netProfit} pctOfRev={parseFloat(pctOf(tm.netProfit, tm.revenue))} color={CHART_COLORS.profit} isResult monthDelta={tmNetPct - lmNetPct}/>
        </div>
      </div>

      {/* 6-Month Trend + Insights ------------------------------------------- */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 390px", gap: 16, marginBottom: 16 }}>

        {/* 6-month bar */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>6-Month Trend</div>
          <div style={{ fontSize: 11, color: "#475569", marginBottom: 16 }}>Revenue · CM1 · Net Profit monthly — stacked for relative scale</div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={MONTHLY} margin={{ top: 0, right: 6, left: 0, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid {...GRID_PROPS}/>
              <XAxis dataKey="month" {...AXIS_PROPS}/>
              <YAxis {...YAXIS_MONEY}/>
              <RechartsTip content={<Tooltip moneyKeys={["revenue","cm1","cm2","netProfit"]}/>}/>
              <Bar dataKey="revenue"   name="Revenue"    fill="rgba(129,140,248,0.22)" radius={[4,4,0,0]}/>
              <Bar dataKey="cm1"       name="CM1"        fill="rgba(56,189,248,0.55)"  radius={[4,4,0,0]}/>
              <Bar dataKey="netProfit" name="Net Profit" fill={CHART_COLORS.profit}     radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
            {[["rgba(129,140,248,0.55)","Revenue"],["rgba(56,189,248,0.8)","CM1"],[CHART_COLORS.profit,"Net Profit"]].map(([c,l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: c }}/>
                <span style={{ fontSize: 10, color: "#64748b" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Signals / Insights */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Financial Signals</div>
            <div style={{ display: "flex", gap: 6 }}>
              {["critical","warning","positive"].map((sev) => {
                const c = INSIGHTS.filter((i) => i.severity === sev).length;
                if (!c) return null;
                return <span key={sev} style={{ fontSize: 9, fontWeight: 700, color: SEV[sev].dot, background: `${SEV[sev].dot}18`, padding: "2px 6px", borderRadius: 4 }}>{c} {sev}</span>;
              })}
            </div>
          </div>
          {INSIGHTS.map((ins) => {
            const s = SEV[ins.severity];
            const isExp = expandedIns === ins.id;
            return (
              <div key={ins.id} className="card-hover" onClick={() => setExpandedIns(isExp ? null : ins.id)}
                style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: "11px 13px", cursor: "pointer" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>{ins.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", lineHeight: 1.4 }}>{ins.title}</div>
                      <span style={{ fontSize: 8, fontWeight: 700, color: s.dot, background: `${s.dot}18`, padding: "2px 6px", borderRadius: 4, flexShrink: 0, textTransform: "uppercase" }}>{s.label}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.55, marginTop: 3, maxHeight: isExp ? "none" : "2.8em", overflow: "hidden" }}>
                      {ins.body}
                    </div>
                    {!isExp && ins.body.length > 90 && (
                      <div style={{ fontSize: 10, color: s.dot, marginTop: 3 }}>Tap to read more ›</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Order Feed ---------------------------------------------------- */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 22px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Live Order Feed</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Real-time · CM1 calculated per order · Flag = margin below 15%</div>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <div className="live-dot"/>
            <span style={{ fontSize: 11, color: "#22c55e", fontWeight: 700 }}>LIVE</span>
          </div>
        </div>

        {/* Table header */}
        <div style={{ display: "grid", gridTemplateColumns: "90px 1fr 110px 90px 70px 70px 120px 70px", padding: "8px 22px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          {["Order","Product","Customer","Channel","Revenue","CM1","Margin Bar","Age"].map((h) => (
            <div key={h} style={{ fontSize: 9, fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.1em" }}>{h}</div>
          ))}
        </div>

        {RECENT_ORDERS.map((o, i) => {
          const isLow = o.flag === "low-margin";
          return (
            <div key={i} className="row-hover" style={{
              display: "grid", gridTemplateColumns: "90px 1fr 110px 90px 70px 70px 120px 70px",
              padding: "9px 22px", alignItems: "center",
              borderBottom: "1px solid rgba(255,255,255,0.03)",
              background: isLow ? "rgba(239,68,68,0.03)" : "transparent",
              cursor: "pointer",
            }}>
              <div style={{ fontSize: 12, color: "#6366f1", fontFamily: "monospace", fontWeight: 600 }}>{o.id}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 12 }} title={o.product}>{o.product}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>{o.customer}</div>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: CHAN_COLOR[o.channel] || "#64748b", background: `${CHAN_COLOR[o.channel] || "#64748b"}18`, padding: "2px 7px", borderRadius: 4 }}>{o.channel}</span>
              </div>
              <div style={{ fontSize: 12, color: "#e2e8f0", fontFamily: "monospace" }}>${o.revenue}</div>
              <div style={{ fontSize: 12, color: CHART_COLORS.cm1, fontFamily: "monospace" }}>${o.cm1}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.min(100, o.cm1Pct)}%`, background: o.cm1Pct > 45 ? "#22c55e" : o.cm1Pct > 25 ? CHART_COLORS.cm1 : o.cm1Pct > 12 ? "#f59e0b" : "#ef4444", borderRadius: 3 }}/>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: o.cm1Pct > 45 ? "#22c55e" : o.cm1Pct > 25 ? CHART_COLORS.cm1 : o.cm1Pct > 12 ? "#f59e0b" : "#ef4444", minWidth: 30 }}>{o.cm1Pct.toFixed(0)}%</span>
                {isLow && <span style={{ fontSize: 8, fontWeight: 800, color: "#ef4444", background: "rgba(239,68,68,0.12)", padding: "1px 5px", borderRadius: 3 }}>LOW</span>}
              </div>
              <div style={{ fontSize: 10, color: "#334155" }}>{o.time}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
