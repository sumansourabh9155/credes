// Sample store: Coastal Active — DTC activewear brand, $2.1M ARR, 18% YoY growth

export const STORE = {
  name: "Coastal Active",
  currency: "$",
  plan: "Growth",
  connectedSince: "Jan 2025",
  shopifyUrl: "coastalactive.myshopify.com",
};

// --- DAILY REVENUE (last 35 days) ---
function genDailyRevenue(baseRev, seed) {
  const days = [];
  let s = seed;
  for (let i = 34; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dow = d.getDay(); // 0=sun
    const isWeekend = dow === 0 || dow === 6;
    // pseudo-random wiggle
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const rand = ((s >>> 0) / 0xffffffff) - 0.5;
    const weekendMult = isWeekend ? 0.82 : 1.06;
    const spikeDays = [5, 12, 20]; // occasional spikes (flash sales etc)
    const spike = spikeDays.includes(34 - i) ? 1.45 : 1.0;
    const rev = Math.round(baseRev * weekendMult * spike * (1 + rand * 0.18));
    const cogs = Math.round(rev * 0.348);
    const shipping = Math.round(rev * 0.082);
    const fees = Math.round(rev * 0.029);
    const adSpend = Math.round(rev * 0.196);
    const overheads = Math.round(rev * 0.161);
    const returns = Math.round(rev * 0.038);
    const cm1 = rev - cogs - shipping - fees - returns;
    const cm2 = cm1 - adSpend;
    const netProfit = cm2 - overheads;
    days.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      fullDate: d.toISOString().slice(0, 10),
      rev, cogs, shipping, fees, returns, adSpend, overheads,
      cm1, cm2, netProfit,
      orders: Math.round(rev / 43.2),
    });
  }
  return days;
}

export const DAILY = genDailyRevenue(5840, 42);

// --- THIS MONTH P&L SUMMARY ---
const monthTotals = DAILY.slice(-30).reduce((acc, d) => {
  Object.keys(d).forEach(k => { if (typeof d[k] === "number") acc[k] = (acc[k] || 0) + d[k]; });
  return acc;
}, {});

export const THIS_MONTH = {
  revenue:    monthTotals.rev,
  cogs:       monthTotals.cogs,
  shipping:   monthTotals.shipping,
  fees:       monthTotals.fees,
  returns:    monthTotals.returns,
  grossProfit: monthTotals.rev - monthTotals.cogs,
  cm1:        monthTotals.cm1,
  adSpend:    monthTotals.adSpend,
  cm2:        monthTotals.cm2,
  overheads:  monthTotals.overheads,
  netProfit:  monthTotals.netProfit,
  orders:     monthTotals.orders,
};

// --- LAST MONTH (for comparison) ---
export const LAST_MONTH = {
  revenue:   162480,
  cogs:       56543,
  shipping:   13483,
  fees:        4702,
  returns:     6012,
  grossProfit: 105937,
  cm1:        81740,
  adSpend:    31210,
  cm2:        50530,
  overheads:  26200,
  netProfit:  24330,
  orders:     3764,
};

// --- MONTHLY TREND (last 6 months) ---
export const MONTHLY = [
  { month: "Nov", revenue: 138400, cm1: 74736, cm2: 47340, netProfit: 20912, orders: 3207 },
  { month: "Dec", revenue: 201600, cm1: 108864, cm2: 68950, netProfit: 36288, orders: 4672 },
  { month: "Jan", revenue: 142200, cm1: 76788, cm2: 48660, netProfit: 22752, orders: 3296 },
  { month: "Feb", revenue: 156800, cm1: 84672, cm2: 53550, netProfit: 25088, orders: 3635 },
  { month: "Mar", revenue: 171300, cm1: 92502, cm2: 58590, netProfit: 27408, orders: 3970 },
  { month: "Apr (cur)", revenue: THIS_MONTH.revenue, cm1: THIS_MONTH.cm1, cm2: THIS_MONTH.cm2, netProfit: THIS_MONTH.netProfit, orders: THIS_MONTH.orders },
];

// --- PRODUCTS ---
export const PRODUCTS = [
  {
    id: "p1", name: "Performance Leggings — Black", sku: "CA-LEG-BLK",
    category: "Bottoms", image: "🩱",
    revenue: 42180, units: 978, aov: 43.1,
    cogs: 12654, shipping: 3459, fees: 1225, returns: 1266, adSpend: 6327,
    overheads: 4218,
    cm1: 24576, cm2: 18249, cm3: 14031,
    cm1Pct: 58.3, cm2Pct: 43.3, cm3Pct: 33.3,
    trend: "+14%", quadrant: "hero",
    velocity: 8.8, // sales velocity score
    margin: 58.3,
    lastMonthCm1Pct: 55.1,
  },
  {
    id: "p2", name: "Cloud 7 Sports Bra", sku: "CA-BRA-CL7",
    category: "Tops", image: "👙",
    revenue: 27840, units: 713, aov: 39.1,
    cogs: 6960, shipping: 2228, fees: 808, returns: 835, adSpend: 4176,
    overheads: 2784,
    cm1: 17009, cm2: 12833, cm3: 10049,
    cm1Pct: 61.1, cm2Pct: 46.1, cm3Pct: 36.1,
    trend: "+22%", quadrant: "hero",
    velocity: 6.4, margin: 61.1,
    lastMonthCm1Pct: 59.3,
  },
  {
    id: "p3", name: "Pro Compression Shorts", sku: "CA-SHT-CMP",
    category: "Bottoms", image: "🩳",
    revenue: 30960, units: 1082, aov: 28.6,
    cogs: 11145, shipping: 2630, fees: 898, returns: 929, adSpend: 4644,
    overheads: 3096,
    cm1: 15358, cm2: 10714, cm3: 7618,
    cm1Pct: 49.6, cm2Pct: 34.6, cm3Pct: 24.6,
    trend: "+3%", quadrant: "cashcow",
    velocity: 9.7, margin: 49.6,
    lastMonthCm1Pct: 50.2,
  },
  {
    id: "p4", name: "Thermal Running Jacket", sku: "CA-JKT-THM",
    category: "Outerwear", image: "🧥",
    revenue: 21600, units: 240, aov: 90.0,
    cogs: 9720, shipping: 2160, fees: 627, returns: 648, adSpend: 3240,
    overheads: 2160,
    cm1: 8445, cm2: 5205, cm3: 3045,
    cm1Pct: 39.1, cm2Pct: 24.1, cm3Pct: 14.1,
    trend: "-8%", quadrant: "cashcow",
    velocity: 2.2, margin: 39.1,
    lastMonthCm1Pct: 41.8,
  },
  {
    id: "p5", name: "Yoga Flow Tank — 2-Pack", sku: "CA-TNK-YG2",
    category: "Tops", image: "🎽",
    revenue: 17280, units: 576, aov: 30.0,
    cogs: 8640, shipping: 1555, fees: 501, returns: 519, adSpend: 2592,
    overheads: 1728,
    cm1: 6065, cm2: 3473, cm3: 1745,
    cm1Pct: 35.1, cm2Pct: 20.1, cm3Pct: 10.1,
    trend: "-2%", quadrant: "trafficdriver",
    velocity: 5.2, margin: 35.1,
    lastMonthCm1Pct: 35.8,
  },
  {
    id: "p6", name: "Recovery Slides", sku: "CA-SLD-RCV",
    category: "Footwear", image: "👟",
    revenue: 8640, units: 432, aov: 20.0,
    cogs: 5616, shipping: 864, fees: 251, returns: 519, adSpend: 1728,
    overheads: 864,
    cm1: 1390, cm2: -338, cm3: -1202,
    cm1Pct: 16.1, cm2Pct: -3.9, cm3Pct: -13.9,
    trend: "-18%", quadrant: "anchor",
    velocity: 3.9, margin: 16.1,
    lastMonthCm1Pct: 19.2,
  },
];

// --- RECENT ORDERS ---
export const RECENT_ORDERS = [
  { id: "#48291", product: "Performance Leggings — Black", customer: "Sarah M.", channel: "Shopify", revenue: 85, cm1: 50, cm1Pct: 58.3, time: "2m ago", flag: null },
  { id: "#48290", product: "Cloud 7 Sports Bra", customer: "Jessica T.", channel: "Shopify", revenue: 39, cm1: 24, cm1Pct: 61.2, time: "7m ago", flag: null },
  { id: "#48289", product: "Recovery Slides × 2", customer: "Mike R.", channel: "Amazon", revenue: 40, cm1: 3, cm1Pct: 7.5, time: "12m ago", flag: "low-margin" },
  { id: "#48288", product: "Pro Compression Shorts", customer: "Dana L.", channel: "Shopify", revenue: 29, cm1: 14, cm1Pct: 49.6, time: "18m ago", flag: null },
  { id: "#48287", product: "Thermal Running Jacket", customer: "Chris P.", channel: "Amazon", revenue: 90, cm1: 35, cm1Pct: 39.1, time: "31m ago", flag: null },
  { id: "#48286", product: "Yoga Flow Tank 2-Pack", customer: "Amy K.", channel: "TikTok", revenue: 30, cm1: 11, cm1Pct: 35.2, time: "44m ago", flag: null },
  { id: "#48285", product: "Recovery Slides", customer: "Tom S.", channel: "Shopify", revenue: 20, cm1: 2, cm1Pct: 9.0, time: "1h ago", flag: "low-margin" },
  { id: "#48284", product: "Performance Leggings × 2", customer: "Rachel B.", channel: "Shopify", revenue: 170, cm1: 99, cm1Pct: 58.5, time: "1h ago", flag: null },
];

// --- CASH FLOW ---
function genCashFlow() {
  const days = [];
  let cash = 287400;
  const today = new Date();
  for (let i = -14; i <= 90; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    // Daily inflow from sales (Shopify payout delay ~3 days)
    const inflow = i < 0
      ? Math.round(5200 + (Math.random() - 0.5) * 1200)
      : Math.round(5600 + (Math.random() - 0.5) * 1400);
    // Daily outflows
    const adSpend = Math.round(1050 + (Math.random() - 0.5) * 200);
    const cogs = i % 30 === 15 ? 22000 : 0; // inventory order mid-month
    const payroll = i % 14 === 0 ? 18500 : 0;
    const subs = i % 30 === 1 ? 4200 : 0;
    const outflow = adSpend + cogs + payroll + subs;
    cash = Math.max(0, cash + inflow - outflow);
    days.push({
      label,
      date: d.toISOString().slice(0, 10),
      cash: Math.round(cash),
      inflow,
      outflow,
      projected: i > 0,
      event: i === 15 ? "Inventory Order" : i === 0 ? "Today" : payroll > 0 ? "Payroll" : null,
    });
  }
  return days;
}
export const CASHFLOW = genCashFlow();

export const RUNWAY = {
  current:     { months: 14.2, label: "Current Trajectory", color: "#16a34a" },
  conservative:{ months: 8.7,  label: "Conservative (−20% rev)", color: "#f59e0b" },
  stress:      { months: 4.2,  label: "Stress Test (−40% rev)", color: "#dc2626" },
};

export const UPCOMING_OBLIGATIONS = [
  { name: "Shopify Subscription", amount: 299,   due: "May 1",  type: "subscription" },
  { name: "Meta Ads Budget",      amount: 4500,  due: "May 3",  type: "ads" },
  { name: "Supplier Invoice (Q2 Inventory)", amount: 22000, due: "May 15", type: "inventory" },
  { name: "Payroll",              amount: 18500, due: "May 14", type: "payroll" },
  { name: "Warehouse / 3PL",     amount: 3200,  due: "May 20", type: "ops" },
  { name: "Google Ads Budget",    amount: 2800,  due: "May 3",  type: "ads" },
];

// --- MARKETING ---
export const AD_CHANNELS = [
  {
    name: "Meta Ads",   icon: "𝕄", color: "#1877f2",
    spend: 18200, revenue: 52400, cm1: 30540, orders: 712,
    roas: 2.88, cmRoas: 1.68, cac: 48, ctr: 2.1, cpm: 14.2,
    lastMonthCmRoas: 2.1,
    campaigns: [
      { name: "ASC — Broad", spend: 8400, cmRoas: 1.9, orders: 342 },
      { name: "Retargeting", spend: 5800, cmRoas: 2.4, orders: 258 },
      { name: "TOF — Lookalike", spend: 4000, cmRoas: 0.8, orders: 112 },
    ],
  },
  {
    name: "Google Ads", icon: "G", color: "#34a853",
    spend: 11400, revenue: 38760, cm1: 22680, orders: 534,
    roas: 3.40, cmRoas: 1.99, cac: 38, ctr: 3.8, cpm: 8.6,
    lastMonthCmRoas: 1.95,
    campaigns: [
      { name: "Shopping — Brand", spend: 4200, cmRoas: 2.8, orders: 267 },
      { name: "PMax", spend: 4800, cmRoas: 1.7, orders: 192 },
      { name: "Search — Non-Brand", spend: 2400, cmRoas: 1.2, orders: 75 },
    ],
  },
  {
    name: "TikTok Ads", icon: "T", color: "#ff0050",
    spend: 5600, revenue: 11200, cm1: 6440, orders: 188,
    roas: 2.00, cmRoas: 1.15, cac: 72, ctr: 1.1, cpm: 22.8,
    lastMonthCmRoas: 1.02,
    campaigns: [
      { name: "VSA — UGC", spend: 3200, cmRoas: 1.4, orders: 128 },
      { name: "TopView", spend: 2400, cmRoas: 0.8, orders: 60 },
    ],
  },
];

export const MARKETING_WEEKLY = [
  { week: "Mar W1", meta: 2.1, google: 1.8, tiktok: 0.9 },
  { week: "Mar W2", meta: 2.3, google: 2.0, tiktok: 1.0 },
  { week: "Mar W3", meta: 1.9, google: 2.1, tiktok: 1.1 },
  { week: "Mar W4", meta: 2.4, google: 2.2, tiktok: 1.2 },
  { week: "Apr W1", meta: 2.2, google: 2.0, tiktok: 1.1 },
  { week: "Apr W2", meta: 2.6, google: 2.1, tiktok: 1.0 },
  { week: "Apr W3", meta: 1.8, google: 2.0, tiktok: 1.3 },
  { week: "Apr W4", meta: 1.7, google: 2.0, tiktok: 1.2 },
];

// --- INSIGHTS (auto-generated smart alerts) ---
export const INSIGHTS = [
  {
    id: 1, type: "warning", icon: "⚠️",
    title: "Recovery Slides losing money after ads",
    body: "CM2 is −$338 this month. Every unit sold at current ad spend destroys $0.78 in value. Consider cutting ad spend or raising price by ≥$4.",
    action: "View product",
    module: "products",
    target: "p6",
    severity: "critical",
  },
  {
    id: 2, type: "insight", icon: "📉",
    title: "Meta ROAS dropped 19% this week",
    body: "CM-based ROAS fell from 2.1x → 1.7x week-over-week. TOF Lookalike campaign is the likely culprit (-61% efficiency). Recommend pausing or reducing budget.",
    action: "View campaigns",
    module: "marketing",
    severity: "warning",
  },
  {
    id: 3, type: "positive", icon: "🚀",
    title: "Cloud 7 Sports Bra is your highest-margin SKU",
    body: "61.1% CM1 — 7.7pp above your next best product. Heavy up Meta ASC targeting this SKU. Potential to add $8K–12K/mo in CM2.",
    action: "View product",
    module: "products",
    target: "p2",
    severity: "opportunity",
  },
  {
    id: 4, type: "insight", icon: "💰",
    title: "Inventory order due May 15 — watch runway",
    body: "$22,000 supplier payment drops your runway from 14.2mo to 11.8mo temporarily. Current cash ($287K) is sufficient — no action needed.",
    action: "View cash flow",
    module: "cashflow",
    severity: "info",
  },
  {
    id: 5, type: "positive", icon: "📈",
    title: "Revenue up 7.9% vs last month",
    body: "April running at $175K vs $162K in March. Contribution margin improved to 57.1% (from 56.1%) as Performance Leggings volume increased.",
    action: null,
    module: "dashboard",
    severity: "positive",
  },
];
