"use client";

import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
  ReferenceLine,
} from "recharts";
import { GRID_PROPS, AXIS_PROPS } from "@/lib/chartTheme";
import { AD_CHANNELS, MARKETING_WEEKLY } from "@/lib/sampleData";

const fmtFull = (n) => `$${Math.round(n).toLocaleString()}`;
const fmt = (n) => n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n}`;

const CHANNEL_COLORS = { "Meta Ads": "#1877f2", "Google Ads": "#34a853", "TikTok Ads": "#ff0050" };
const CHANNEL_SHORT  = { "Meta Ads": "Meta", "Google Ads": "Google", "TikTok Ads": "TikTok" };

// Estimated LTV by channel (based on repeat purchase behaviour)
const CHANNEL_LTV = { "Meta Ads": 165, "Google Ads": 240, "TikTok Ads": 90 };

const THRESHOLD_OPTIONS = [
  { value: 1.0, label: "Breakeven", sub: "Not losing money", color: "#64748b" },
  { value: 1.5, label: "Profitable", sub: "Industry healthy floor", color: "#f59e0b" },
  { value: 2.0, label: "High ROI",  sub: "Strong performance", color: "#22c55e" },
];

function RoasTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", fontSize: 12, minWidth: 200, boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}>
      <div style={{ color: "#64748b", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill }} />
            <span style={{ color: "#94a3b8" }}>{p.name}</span>
          </div>
          <span style={{ color: "#f1f5f9", fontFamily: "monospace", fontWeight: 700 }}>
            {typeof p.value === "number" && p.value < 20 ? `${p.value}x` : fmtFull(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function TrendTooltip({ active, payload, label, threshold }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", fontSize: 12, minWidth: 190, boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}>
      <div style={{ color: "#64748b", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>{label}</div>
      {payload.map((p) => {
        const below = p.value < threshold;
        return (
          <div key={p.name} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
              <span style={{ color: "#94a3b8" }}>{p.name}</span>
            </div>
            <span style={{ fontFamily: "monospace", fontWeight: 700, color: below ? "#ef4444" : "#f1f5f9" }}>{p.value}x</span>
          </div>
        );
      })}
      <div style={{ fontSize: 10, color: "#334155", marginTop: 6, paddingTop: 6, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        Threshold: {threshold}x CM-ROAS
      </div>
    </div>
  );
}

function StatusBadge({ cmRoas, threshold }) {
  const good    = cmRoas >= threshold;
  const caution = cmRoas >= 1.0 && cmRoas < threshold;
  const bad     = cmRoas < 1.0;
  const [label, color, bg] = bad
    ? ["Losing $", "#ef4444", "rgba(239,68,68,0.12)"]
    : caution
    ? ["Below target", "#f59e0b", "rgba(245,158,11,0.12)"]
    : ["On target", "#22c55e", "rgba(34,197,94,0.12)"];
  return (
    <span style={{ fontSize: 9, fontWeight: 700, color, background: bg, padding: "2px 7px", borderRadius: 4 }}>{label}</span>
  );
}

export default function Marketing() {
  const [selectedChannel, setSelectedChannel] = useState(AD_CHANNELS[0]);
  const [threshold, setThreshold] = useState(1.5);

  const totalSpend  = AD_CHANNELS.reduce((s, c) => s + c.spend, 0);
  const totalCm1    = AD_CHANNELS.reduce((s, c) => s + c.cm1, 0);
  const totalOrders = AD_CHANNELS.reduce((s, c) => s + c.orders, 0);
  const blendedCmRoas  = (totalCm1 / totalSpend).toFixed(2);
  const blendedCac     = Math.round(totalSpend / totalOrders);
  const blendedMer     = (AD_CHANNELS.reduce((s, c) => s + c.revenue, 0) / totalSpend).toFixed(2);

  const spendPieData  = AD_CHANNELS.map((c) => ({ name: c.name, value: c.spend, color: CHANNEL_COLORS[c.name] }));
  const channelBarData = AD_CHANNELS.map((c) => ({
    name: CHANNEL_SHORT[c.name],
    "Revenue ROAS": c.roas,
    "CM-Based ROAS": c.cmRoas,
  }));

  // Budget reallocation optimizer
  const reallocationOpts = useMemo(() => {
    const underperforming = AD_CHANNELS.filter((c) => c.cmRoas < threshold).sort((a, b) => a.cmRoas - b.cmRoas);
    const overperforming  = AD_CHANNELS.filter((c) => c.cmRoas >= threshold).sort((a, b) => b.cmRoas - a.cmRoas);
    if (!underperforming.length || !overperforming.length) return [];
    const source = underperforming[0];
    const dest   = overperforming[0];
    const shiftAmt = Math.round(source.spend * 0.4); // shift 40% of underperformer
    const cmGain   = Math.round(shiftAmt * (dest.cmRoas - source.cmRoas));
    return [{ source, dest, shiftAmt, cmGain }];
  }, [threshold]);

  // LTV data
  const ltvData = AD_CHANNELS.map((c) => ({
    name: CHANNEL_SHORT[c.name],
    ltv: CHANNEL_LTV[c.name],
    cac: c.cac,
    ratio: +(CHANNEL_LTV[c.name] / c.cac).toFixed(1),
    color: CHANNEL_COLORS[c.name],
  }));

  const thresholdMeta = THRESHOLD_OPTIONS.find((t) => t.value === threshold);

  return (
    <div style={{ padding: "28px 36px 60px", maxWidth: 1200, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
            Marketing Intelligence
          </h1>
          <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>
            CM-based ROAS — actual profit per ad dollar after all variable costs. Last 30 days · Apr 2026.
          </p>
        </div>
        {/* Break-even threshold selector */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Profitability threshold
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {THRESHOLD_OPTIONS.map((t) => (
              <button key={t.value} onClick={() => setThreshold(t.value)} style={{
                padding: "5px 12px", borderRadius: 7, border: "1px solid",
                background: threshold === t.value ? `${t.color}18` : "transparent",
                borderColor: threshold === t.value ? t.color : "rgba(255,255,255,0.08)",
                color: threshold === t.value ? t.color : "#475569",
                fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
              }}>
                {t.label} {t.value}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        {[
          { label: "Total Ad Spend", value: fmt(totalSpend), sub: "Meta + Google + TikTok", color: "#f59e0b" },
          { label: "Blended CM-ROAS", value: `${blendedCmRoas}×`, sub: "Profit per $1 spent — all channels", color: +blendedCmRoas >= threshold ? "#22c55e" : "#ef4444" },
          { label: "MER (Blended)", value: `${blendedMer}×`, sub: "Total revenue ÷ total spend", color: "#818cf8" },
          { label: "CM1 from Ads", value: fmt(totalCm1), sub: "After COGS, shipping, fees, returns", color: "#0ea5e9" },
          { label: "Blended CAC", value: `$${blendedCac}`, sub: `Across ${totalOrders} new customers`, color: "#94a3b8" },
        ].map((k) => (
          <div key={k.label} className="card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 20px", flex: 1, minWidth: 150 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: k.color, fontFamily: "var(--font-jetbrains), monospace" }}>{k.value}</div>
            <div style={{ fontSize: 11, color: "#334155", marginTop: 6 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* CM-ROAS Explainer */}
      <div style={{ background: "rgba(129,140,248,0.06)", border: "1px solid rgba(129,140,248,0.18)", borderRadius: 12, padding: "13px 18px", marginBottom: 20, display: "flex", gap: 14, alignItems: "flex-start" }}>
        <span style={{ fontSize: 18, marginTop: 1 }}>💡</span>
        <div>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#c7d2fe" }}>CM-Based ROAS vs Revenue ROAS: </span>
          <span style={{ fontSize: 13, color: "#64748b" }}>
            Standard ROAS = Revenue ÷ Spend. CM-ROAS = (Revenue − COGS − Shipping − Fees − Returns) ÷ Spend.
            A 3.4× revenue ROAS can be a 1.7× CM-ROAS — barely profitable. You need CM-ROAS {" > "}{threshold}× to hit your {thresholdMeta?.label.toLowerCase()} target.
          </span>
        </div>
      </div>

      {/* ROAS Comparison + Spend Breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, marginBottom: 20 }}>

        {/* ROAS Chart */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Revenue ROAS vs. CM-Based ROAS</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>
            Gap between reported ROAS and actual profitability. Threshold line = {threshold}× ({thresholdMeta?.label}).
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={channelBarData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} tickFormatter={(v) => `${v}×`} domain={[0, 4]} width={35} />
              <Tooltip content={<RoasTooltip />} />
              <ReferenceLine y={threshold} stroke={thresholdMeta?.color} strokeDasharray="5 3" strokeWidth={1.5}
                label={{ value: `${threshold}× target`, fill: thresholdMeta?.color, fontSize: 9, position: "insideTopRight" }} />
              <Bar dataKey="Revenue ROAS" fill="rgba(129,140,248,0.25)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="CM-Based ROAS" radius={[4, 4, 0, 0]}>
                {AD_CHANNELS.map((c, i) => (
                  <Cell key={i} fill={c.cmRoas >= threshold ? "#22c55e" : c.cmRoas >= 1.0 ? "#f59e0b" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(129,140,248,0.4)" }} />
              <span style={{ fontSize: 10, color: "#64748b" }}>Revenue ROAS (vanity)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: "#22c55e" }} />
              <span style={{ fontSize: 10, color: "#64748b" }}>CM-Based ROAS (what matters)</span>
            </div>
          </div>
        </div>

        {/* Spend Pie + channel list */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Ad Spend Allocation</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 10 }}>Share of budget by channel</div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={spendPieData} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} dataKey="value">
                {spendPieData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {AD_CHANNELS.map((c) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: CHANNEL_COLORS[c.name] }} />
                  <span style={{ fontSize: 12, color: "#94a3b8" }}>{c.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, color: "#64748b", fontFamily: "var(--font-jetbrains), monospace" }}>{fmt(c.spend)}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: c.cmRoas >= threshold ? "#22c55e" : c.cmRoas >= 1.0 ? "#f59e0b" : "#ef4444", fontFamily: "var(--font-jetbrains), monospace" }}>
                    {c.cmRoas}×
                  </span>
                  <StatusBadge cmRoas={c.cmRoas} threshold={threshold} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget Reallocation Optimizer */}
      {reallocationOpts.length > 0 && (
        <div style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.22)", borderRadius: 14, padding: "20px 22px", marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: 20, marginTop: 2 }}>⚡</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fbbf24", marginBottom: 6 }}>Budget Reallocation Opportunity</div>
              {reallocationOpts.map(({ source, dest, shiftAmt, cmGain }, i) => (
                <div key={i}>
                  <div style={{ fontSize: 13, color: "#fde68a", lineHeight: 1.65 }}>
                    Shift <strong style={{ color: "#fff" }}>{fmt(shiftAmt)}/mo</strong> from{" "}
                    <strong style={{ color: CHANNEL_COLORS[source.name] }}>{CHANNEL_SHORT[source.name]}</strong> ({source.cmRoas}× CM-ROAS) to{" "}
                    <strong style={{ color: CHANNEL_COLORS[dest.name] }}>{CHANNEL_SHORT[dest.name]}</strong> ({dest.cmRoas}× CM-ROAS)
                    {" "}→ estimated <strong style={{ color: "#22c55e" }}>+{fmt(cmGain)} CM1/month</strong>.
                  </div>
                  <div style={{ fontSize: 12, color: "#92400e", marginTop: 6, lineHeight: 1.5 }}>
                    Calculation: {fmt(shiftAmt)} × ({dest.cmRoas} − {source.cmRoas}) = {fmt(cmGain)} incremental contribution margin per month.
                    That's <strong style={{ color: "#fde68a" }}>{fmt(cmGain * 12)}/year</strong> left on the table at the current allocation.
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CM-ROAS Trend + LTV:CAC */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, marginBottom: 20 }}>

        {/* ROAS Trend */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>CM-ROAS Trend — Last 8 Weeks</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>
            Dashed threshold = {threshold}× ({thresholdMeta?.label}). Channels below = unprofitable at target.
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={MARKETING_WEEKLY} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="week" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} tickFormatter={(v) => `${v}×`} domain={[0.5, 3.2]} width={35} />
              <Tooltip content={<TrendTooltip threshold={threshold} />} />
              <ReferenceLine y={threshold} stroke={thresholdMeta?.color} strokeDasharray="5 3" strokeWidth={1.5}
                label={{ value: `${threshold}× target`, fill: thresholdMeta?.color, fontSize: 9, position: "insideTopRight" }} />
              <Line type="monotone" dataKey="meta"   name="Meta"   stroke="#1877f2" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="google" name="Google" stroke="#34a853" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="tiktok" name="TikTok" stroke="#ff0050" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
            {[["#1877f2", "Meta"], ["#34a853", "Google"], ["#ff0050", "TikTok"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 14, height: 2, background: c, borderRadius: 1 }} />
                <span style={{ fontSize: 10, color: "#64748b" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* LTV:CAC */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>LTV : CAC Ratio</div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 16 }}>
            Customer lifetime value vs. acquisition cost. Target ≥ 3×. Based on 24-month cohort estimates.
          </div>
          {ltvData.map((c) => {
            const ratioColor = c.ratio >= 3 ? "#22c55e" : c.ratio >= 2 ? "#f59e0b" : "#ef4444";
            return (
              <div key={c.name} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.color }} />
                    <span style={{ fontSize: 12, color: "#e2e8f0", fontWeight: 600 }}>{c.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "#64748b" }}>LTV ${c.ltv} / CAC ${c.cac}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: ratioColor, fontFamily: "var(--font-jetbrains), monospace" }}>{c.ratio}×</span>
                  </div>
                </div>
                {/* Visual bar */}
                <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, (c.ratio / 4) * 100)}%`, height: "100%", background: ratioColor, borderRadius: 3, transition: "width 0.4s" }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop: 8, background: "rgba(129,140,248,0.06)", border: "1px solid rgba(129,140,248,0.15)", borderRadius: 8, padding: "9px 12px", fontSize: 11, color: "#a5b4fc", lineHeight: 1.5 }}>
            Google customers have 2.7× higher LTV than TikTok — supports shifting budget despite higher CAC ($124 vs $52).
          </div>
        </div>
      </div>

      {/* Channel Deep Dive */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px 22px" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 14 }}>Channel Deep Dive</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {AD_CHANNELS.map((c) => (
            <button key={c.name} onClick={() => setSelectedChannel(c)} style={{
              padding: "7px 16px", borderRadius: 8, border: "1px solid",
              background: selectedChannel.name === c.name ? `${CHANNEL_COLORS[c.name]}20` : "transparent",
              borderColor: selectedChannel.name === c.name ? CHANNEL_COLORS[c.name] : "rgba(255,255,255,0.08)",
              color: selectedChannel.name === c.name ? CHANNEL_COLORS[c.name] : "#475569",
              fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
            }}>
              {CHANNEL_SHORT[c.name]}
              <span style={{ marginLeft: 6, fontSize: 10, opacity: 0.7 }}>{c.cmRoas}×</span>
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 24 }}>
          {/* Metrics */}
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { label: "Spend", value: fmt(selectedChannel.spend) },
                { label: "CM-ROAS", value: `${selectedChannel.cmRoas}×`, color: selectedChannel.cmRoas >= threshold ? "#22c55e" : "#f59e0b" },
                { label: "CM1 Generated", value: fmt(selectedChannel.cm1) },
                { label: "CAC", value: `$${selectedChannel.cac}` },
                { label: "Orders", value: selectedChannel.orders },
                { label: "CTR", value: `${selectedChannel.ctr}%` },
              ].map((k) => (
                <div key={k.label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "10px 12px" }}>
                  <div style={{ fontSize: 10, color: "#475569", marginBottom: 4 }}>{k.label}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: "var(--font-jetbrains), monospace", color: k.color || "#e2e8f0" }}>{k.value}</div>
                </div>
              ))}
            </div>
            {selectedChannel.cmRoas < threshold && (
              <div style={{ background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.22)", borderRadius: 8, padding: "10px 12px", fontSize: 11, color: "#fde68a", lineHeight: 1.55 }}>
                ⚠ {CHANNEL_SHORT[selectedChannel.name]} CM-ROAS ({selectedChannel.cmRoas}×) is below your {threshold}× target.
                Shift {fmt(Math.round(selectedChannel.spend * 0.4))} to the strongest channel to gain ~{fmt(Math.round(selectedChannel.spend * 0.4 * (Math.max(...AD_CHANNELS.map(c => c.cmRoas)) - selectedChannel.cmRoas)))} CM1.
              </div>
            )}
          </div>

          {/* Campaign list */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Campaigns · Last 30 days
            </div>
            {selectedChannel.campaigns.map((cam, i) => (
              <div key={i} className="row-hover" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 8px", borderBottom: i < selectedChannel.campaigns.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", borderRadius: 6 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#e2e8f0" }}>{cam.name}</div>
                  <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{cam.orders} orders · {fmt(cam.spend || 0)} spend</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ width: 60, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, (cam.cmRoas / (threshold * 2)) * 100)}%`, height: "100%", background: cam.cmRoas >= threshold ? "#22c55e" : cam.cmRoas >= 1.0 ? "#f59e0b" : "#ef4444", borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: cam.cmRoas >= threshold ? "#22c55e" : cam.cmRoas >= 1.0 ? "#f59e0b" : "#ef4444", fontFamily: "var(--font-jetbrains), monospace", minWidth: 36 }}>
                    {cam.cmRoas}×
                  </span>
                  {cam.cmRoas < threshold && (
                    <span style={{ fontSize: 9, fontWeight: 700, color: "#ef4444", background: "rgba(239,68,68,0.12)", padding: "2px 6px", borderRadius: 3 }}>Pause</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
