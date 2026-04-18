// Shared chart styles and helpers
export const CHART_COLORS = {
  revenue:    "#818cf8",
  cm1:        "#38bdf8",
  cm2:        "#a78bfa",
  profit:     "#22c55e",
  adSpend:    "#f59e0b",
  danger:     "#ef4444",
  warning:    "#f59e0b",
  muted:      "#334155",
};

export const GRID_PROPS = {
  strokeDasharray: "3 3",
  stroke: "rgba(255,255,255,0.045)",
  vertical: false,
};

export const AXIS_PROPS = {
  tick: { fill: "#334155", fontSize: 10, fontFamily: "system-ui" },
  tickLine: false,
  axisLine: false,
};

export const YAXIS_MONEY = {
  ...AXIS_PROPS,
  tickFormatter: (v) => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`,
  width: 44,
};

export const YAXIS_PCT = {
  ...AXIS_PROPS,
  tickFormatter: (v) => `${v}x`,
  width: 34,
};

export function Tooltip({ active, payload, label, moneyKeys = [], pctKeys = [], extraKeys = [] }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#0d1117",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 10,
      padding: "12px 16px",
      fontSize: 12,
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      minWidth: 150,
    }}>
      {label && <div style={{ color: "#64748b", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>{label}</div>}
      {payload.map((p) => {
        const isNeg = p.value < 0;
        const formattedVal =
          moneyKeys.includes(p.dataKey) ? `$${Math.abs(p.value).toLocaleString()}`
          : pctKeys.includes(p.dataKey) ? `${p.value}x`
          : typeof p.value === "number" && p.value > 100 ? `$${p.value.toLocaleString()}`
          : p.value;
        return (
          <div key={p.dataKey || p.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
              <span style={{ color: "#94a3b8" }}>{p.name}</span>
            </div>
            <span style={{ color: isNeg ? "#ef4444" : "#f1f5f9", fontFamily: "monospace", fontWeight: 700 }}>
              {isNeg ? "−" : ""}{formattedVal}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export const PERIOD_LABELS = { "7d": "7 days", "14d": "14 days", "30d": "30 days" };
