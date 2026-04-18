"use client";

import { useState, useMemo } from "react";
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, ReferenceArea,
} from "recharts";
import { GRID_PROPS, AXIS_PROPS } from "@/lib/chartTheme";
import { CASHFLOW, RUNWAY, UPCOMING_OBLIGATIONS } from "@/lib/sampleData";

const fmtFull = (n) => `$${Math.round(n).toLocaleString()}`;
const fmt = (n) => n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;

const SCENARIOS = [
  { id: "current",      label: "Current",      color: "#22c55e", deltaMult: 1.00 },
  { id: "conservative", label: "−35% Revenue", color: "#f59e0b", deltaMult: 0.65 },
  { id: "stress",       label: "Stress −40%",  color: "#ef4444", deltaMult: 0.30 },
];

const OBLIGATION_COLORS = { subscription: "#818cf8", ads: "#f59e0b", inventory: "#ea580c", payroll: "#0ea5e9", ops: "#64748b" };
const OBLIGATION_ICONS  = { subscription: "💻", ads: "📢", inventory: "📦", payroll: "👥", ops: "🏭" };

function RunwayGauge({ months, label, desc }) {
  const maxMonths = 18;
  const pct = Math.min(1, months / maxMonths);
  const r = 58, cx = 75, cy = 68;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const pt = (deg) => ({ x: cx + r * Math.cos(toRad(deg)), y: cy + r * Math.sin(toRad(deg)) });
  const largeArc = pct > 0.5 ? 1 : 0;
  const endDeg = 180 + pct * 180;
  const end = pt(endDeg);
  const arcColor = months >= 12 ? "#22c55e" : months >= 6 ? "#f59e0b" : "#ef4444";
  const p33 = pt(180 + 0.33 * 180);
  const p67 = pt(180 + 0.67 * 180);

  return (
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 14px", textAlign: "center", flex: 1, minWidth: 130 }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</div>
      <svg width="150" height="82" viewBox="0 0 150 82" style={{ display: "block", margin: "0 auto" }}>
        {/* Zone tracks */}
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${p33.x} ${p33.y}`} stroke="rgba(239,68,68,0.14)" strokeWidth="11" fill="none" strokeLinecap="butt" />
        <path d={`M ${p33.x} ${p33.y} A ${r} ${r} 0 0 1 ${p67.x} ${p67.y}`} stroke="rgba(245,158,11,0.14)" strokeWidth="11" fill="none" strokeLinecap="butt" />
        <path d={`M ${p67.x} ${p67.y} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} stroke="rgba(34,197,94,0.14)" strokeWidth="11" fill="none" strokeLinecap="butt" />
        {/* Progress */}
        {pct > 0 && (
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`}
            stroke={arcColor} strokeWidth="11" fill="none" strokeLinecap="round" />
        )}
        <text x={cx} y={cy - 4} textAnchor="middle" fill={arcColor} fontSize="22" fontWeight="800" fontFamily="monospace">{months}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#475569" fontSize="9">months</text>
      </svg>
      <div style={{ fontSize: 10, color: "#475569", marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
    </div>
  );
}

function CashTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  const visible = payload.filter((p) => p.value != null && p.dataKey?.startsWith("cash"));
  return (
    <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", fontSize: 12, minWidth: 210, boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}>
      <div style={{ color: "#64748b", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>
        {label}{d?.event && d.event !== "Today" ? ` — ${d.event}` : ""}
      </div>
      {visible.map((p) => (
        <div key={p.dataKey} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
            <span style={{ color: "#94a3b8" }}>{p.name}</span>
          </div>
          <span style={{ color: "#f1f5f9", fontFamily: "monospace", fontWeight: 700 }}>{fmtFull(p.value)}</span>
        </div>
      ))}
      {d?.projected && <div style={{ fontSize: 10, color: "#334155", marginTop: 6, paddingTop: 6, borderTop: "1px solid rgba(255,255,255,0.06)" }}>Projected</div>}
    </div>
  );
}

function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", fontSize: 12, minWidth: 180, boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}>
      <div style={{ color: "#64748b", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill }} />
            <span style={{ color: "#94a3b8" }}>{p.name}</span>
          </div>
          <span style={{ color: "#f1f5f9", fontFamily: "monospace", fontWeight: 700 }}>{fmtFull(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function CashFlow() {
  const [activeScenario, setActiveScenario] = useState("current");

  const todayIdx = useMemo(() => CASHFLOW.findIndex((d) => d.event === "Today"), []);
  const todayCash = CASHFLOW[todayIdx]?.cash || 287400;

  const chartData = useMemo(() => CASHFLOW.map((d) => {
    if (!d.projected) {
      return { ...d, cashCurrent: d.cash, cashConservative: d.cash, cashStress: d.cash };
    }
    const delta = d.cash - todayCash;
    return {
      ...d,
      cashCurrent: d.cash,
      cashConservative: Math.max(0, Math.round(todayCash + delta * 0.65)),
      cashStress:       Math.max(0, Math.round(todayCash + delta * 0.30)),
    };
  }), [todayCash]);

  const breachIdx = useMemo(() => {
    const key = { current: "cashCurrent", conservative: "cashConservative", stress: "cashStress" }[activeScenario];
    return chartData.findIndex((d) => d.projected && d[key] < 50000);
  }, [chartData, activeScenario]);
  const breachLabel = breachIdx > 0 ? chartData[breachIdx]?.label : null;

  const cash30 = chartData[todayIdx + 30]?.cashCurrent || 0;
  const cash60 = chartData[todayIdx + 60]?.cashCurrent || 0;
  const cash90 = chartData[todayIdx + 90]?.cashCurrent || 0;

  const eventLines = chartData.filter((d) => d.projected && d.event && d.event !== "Today");

  const lineProps = (id) => {
    const s = SCENARIOS.find((sc) => sc.id === id);
    const active = activeScenario === id;
    return {
      stroke: s.color,
      strokeWidth: active ? 2.5 : 1,
      strokeOpacity: active ? 1 : 0.18,
      strokeDasharray: id === "stress" ? "5 3" : id === "conservative" ? "3 2" : "0",
      dot: false,
      isAnimationActive: false,
    };
  };

  const totalObligations = UPCOMING_OBLIGATIONS.reduce((s, o) => s + o.amount, 0);
  const coverageRatio = ((todayCash + 48000) / totalObligations).toFixed(1);

  return (
    <div style={{ padding: "28px 36px 60px", maxWidth: 1200, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
          Cash Flow & Runway
        </h1>
        <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>
          90-day forward forecast with live scenario modeling — all three trajectories visible simultaneously.
        </p>
      </div>

      {/* KPI Strip */}
      <div style={{ display: "flex", gap: 14, marginBottom: 28, flexWrap: "wrap" }}>
        {[
          { label: "Cash Balance Today", value: fmtFull(todayCash), sub: "Across all accounts", color: "#f8fafc", delta: null },
          { label: "In 30 Days", value: fmt(cash30), sub: "Current trajectory", color: "#0ea5e9", delta: cash30 - todayCash },
          { label: "In 60 Days", value: fmt(cash60), sub: "Before Q2 inventory", color: "#818cf8", delta: cash60 - todayCash },
          { label: "In 90 Days", value: fmt(cash90), sub: "End of forecast period", color: "#22c55e", delta: cash90 - todayCash },
        ].map((k) => (
          <div key={k.label} className="card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 22px", flex: 1, minWidth: 160 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: k.color, fontFamily: "var(--font-jetbrains), monospace" }}>{k.value}</div>
            {k.delta != null
              ? <div style={{ fontSize: 11, marginTop: 4, color: k.delta >= 0 ? "#22c55e" : "#ef4444" }}>{k.delta >= 0 ? "▲" : "▼"} {fmt(Math.abs(k.delta))} vs today</div>
              : <div style={{ fontSize: 11, color: "#334155", marginTop: 6 }}>{k.sub}</div>}
          </div>
        ))}
      </div>

      {/* Main Chart */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "22px 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>90-Day Cash Forecast — All Scenarios</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 3 }}>
              Click a scenario to highlight. Dashed lines = projected. Red zone = minimum safe cash ($50K).
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {SCENARIOS.map((s) => (
              <button key={s.id} onClick={() => setActiveScenario(s.id)} style={{
                padding: "6px 14px", borderRadius: 7, border: "1px solid",
                background: activeScenario === s.id ? `${s.color}18` : "transparent",
                borderColor: activeScenario === s.id ? s.color : "rgba(255,255,255,0.08)",
                color: activeScenario === s.id ? s.color : "#475569",
                fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
              }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <defs>
              {SCENARIOS.map((s) => (
                <linearGradient key={s.id} id={`grad-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={s.color} stopOpacity={0.14} />
                  <stop offset="95%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="label" {...AXIS_PROPS} interval={6} />
            <YAxis {...AXIS_PROPS} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} width={52} />
            <Tooltip content={<CashTooltip />} />

            {/* Danger zone */}
            <ReferenceArea y1={0} y2={50000} fill="rgba(239,68,68,0.04)" />
            <ReferenceLine y={50000} stroke="#ef4444" strokeDasharray="6 3" strokeWidth={1.5}
              label={{ value: "Min. $50K", fill: "#ef4444", fontSize: 9, position: "insideTopLeft" }} />

            {/* Today marker */}
            <ReferenceLine x={chartData[todayIdx]?.label} stroke="rgba(255,255,255,0.18)" strokeDasharray="4 4"
              label={{ value: "Today", fill: "#64748b", fontSize: 9, position: "top" }} />

            {/* Key event annotations */}
            {eventLines.slice(0, 4).map((e) => (
              <ReferenceLine key={e.label} x={e.label} stroke="rgba(255,255,255,0.08)" strokeWidth={1}
                label={{ value: e.event.split(" ")[0], fill: "#334155", fontSize: 8, position: "insideTop" }} />
            ))}

            {/* Breach marker */}
            {breachLabel && (
              <ReferenceLine x={breachLabel} stroke="#ef4444" strokeWidth={2}
                label={{ value: "⚠ Breach", fill: "#ef4444", fontSize: 9, position: "top" }} />
            )}

            {/* Area fill for active scenario only */}
            {activeScenario === "current" && (
              <Area type="monotone" dataKey="cashCurrent" fill="url(#grad-current)" stroke="none" dot={false} isAnimationActive={false} />
            )}
            {activeScenario === "conservative" && (
              <Area type="monotone" dataKey="cashConservative" fill="url(#grad-conservative)" stroke="none" dot={false} isAnimationActive={false} />
            )}
            {activeScenario === "stress" && (
              <Area type="monotone" dataKey="cashStress" fill="url(#grad-stress)" stroke="none" dot={false} isAnimationActive={false} />
            )}

            {/* Lines — stress first (bottom of stack) */}
            <Line type="monotone" dataKey="cashStress" name="Stress (−40%)" {...lineProps("stress")} />
            <Line type="monotone" dataKey="cashConservative" name="Conservative (−35%)" {...lineProps("conservative")} />
            <Line type="monotone" dataKey="cashCurrent" name="Current" {...lineProps("current")} />
          </ComposedChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div style={{ display: "flex", gap: 18, marginTop: 12 }}>
          {SCENARIOS.map((s) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", opacity: activeScenario === s.id ? 1 : 0.45 }} onClick={() => setActiveScenario(s.id)}>
              <div style={{ width: 18, height: 2, background: s.color, borderRadius: 1 }} />
              <span style={{ fontSize: 10, color: "#64748b" }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Contextual insight banner */}
        {activeScenario === "current" && (
          <div style={{ marginTop: 14, background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#86efac", lineHeight: 1.6 }}>
            <strong>Current trajectory:</strong> 14.2 months runway at today's burn rate. Cash stays well above $50K throughout the 90-day window.
            The Apr 28 dip is the $34K inventory order — fully factored in.
          </div>
        )}
        {activeScenario === "conservative" && (
          <div style={{ marginTop: 14, background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#fde68a", lineHeight: 1.6 }}>
            <strong>Conservative (−35% revenue):</strong> Runway drops to 8.7 months. Cash stays above $50K minimum — but margin for error shrinks.
            Review variable cost levers now: pause TikTok ($3.2K/mo), slow non-critical ad scaling.
          </div>
        )}
        {activeScenario === "stress" && (
          <div style={{ marginTop: 14, background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#fca5a5", lineHeight: 1.6 }}>
            <strong>Stress test (−40% revenue):</strong> Cash breaches $50K around day 75. Runway falls to 4.2 months.
            Immediate actions: cut $8–10K/mo variable costs, pause TikTok and bottom-quartile Meta campaigns, delay next inventory order by 3 weeks.
          </div>
        )}
      </div>

      {/* Runway + Obligations */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, marginBottom: 20 }}>

        {/* Runway gauges + working capital */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Runway by Scenario</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 18 }}>
            Months of cash at different revenue levels. Green = safe, amber = watch closely, red = act now.
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <RunwayGauge months={RUNWAY.current.months}      label="Current"         desc="At current revenue & burn" />
            <RunwayGauge months={RUNWAY.conservative.months} label="−35% Revenue"    desc="Revenue drops, costs fixed" />
            <RunwayGauge months={RUNWAY.stress.months}       label="Stress −40%"     desc="Severe downturn test" />
          </div>

          {/* Working Capital */}
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 12 }}>Working Capital Health</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {[
                { label: "Current Assets", value: fmtFull(todayCash + 48000), sub: "Cash + AR", color: "#22c55e" },
                { label: "30-Day Liabilities", value: fmtFull(totalObligations), sub: "Confirmed outflows", color: "#ef4444" },
                { label: "Coverage Ratio", value: `${coverageRatio}×`, sub: coverageRatio >= 2 ? "Healthy (≥2×)" : "Watch (target 2×)", color: coverageRatio >= 2 ? "#22c55e" : "#f59e0b" },
              ].map((k) => (
                <div key={k.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 10, color: "#475569", marginBottom: 4 }}>{k.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: k.color, fontFamily: "var(--font-jetbrains), monospace" }}>{k.value}</div>
                  <div style={{ fontSize: 10, color: "#334155", marginTop: 4 }}>{k.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upcoming Obligations */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Upcoming Obligations</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>Known cash outflows — next 30 days</div>
          {UPCOMING_OBLIGATIONS.map((o, i) => (
            <div key={i} className="row-hover" style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontSize: 15 }}>{OBLIGATION_ICONS[o.type]}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: "#e2e8f0" }}>{o.name}</div>
                <div style={{ fontSize: 10, color: "#475569", marginTop: 1 }}>Due {o.due}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", fontFamily: "var(--font-jetbrains), monospace" }}>${o.amount.toLocaleString()}</div>
                <div style={{ display: "inline-block", fontSize: 9, fontWeight: 700, color: OBLIGATION_COLORS[o.type], background: `${OBLIGATION_COLORS[o.type]}18`, padding: "1px 6px", borderRadius: 3, marginTop: 2 }}>
                  {o.type}
                </div>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#64748b" }}>Total 30-day outflows</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#f1f5f9", fontFamily: "var(--font-jetbrains), monospace" }}>
              ${totalObligations.toLocaleString()}
            </span>
          </div>
          <div style={{ marginTop: 10, background: "rgba(14,165,233,0.06)", border: "1px solid rgba(14,165,233,0.18)", borderRadius: 8, padding: "9px 12px", fontSize: 11, color: "#7dd3fc", lineHeight: 1.5 }}>
            Current balance covers {coverageRatio}× next 30 days of obligations — above the 2× target threshold.
          </div>
        </div>
      </div>

      {/* Inflow/Outflow bar chart */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "22px 24px" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Daily Cash Movements — Last 14 Days</div>
        <div style={{ fontSize: 12, color: "#475569", marginBottom: 16 }}>
          Actuals only. Inflows = Shopify payouts + returns refunds. Outflows = supplier, ads, ops, payroll.
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={CASHFLOW.filter((d) => !d.projected).slice(-14)} margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="label" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} width={44} />
            <Tooltip content={<BarTooltip />} />
            <Bar dataKey="inflow"  name="Inflow"  fill="rgba(34,197,94,0.55)"  radius={[3, 3, 0, 0]} />
            <Bar dataKey="outflow" name="Outflow" fill="rgba(239,68,68,0.5)"  radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
