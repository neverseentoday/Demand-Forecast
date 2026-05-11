import { useState, useEffect, useMemo, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import Papa from "papaparse";
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, ReferenceLine,
} from "recharts";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

function fmtMonth(m) {
  if (!m) return m;
  const [y, mo] = m.split("-");
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+mo - 1];
  return `${name} '${y.slice(2)}`;
}

/* ── count-up hook ── */
function useCountUp(target, active, dur = 700) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active || !target) return;
    const n = parseFloat(String(target).replace(/,/g, "")) || 0;
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setV(Math.round(ease * n));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, active]);
  return v;
}

/* ── custom tooltip ── */
const GlassTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(10,12,20,.95)",
      border: "1px solid rgba(255,153,0,.25)",
      borderRadius: 12, padding: "12px 16px",
      boxShadow: "0 12px 40px rgba(0,0,0,.6),0 0 0 1px rgba(255,153,0,.08)",
      backdropFilter: "blur(20px)",
    }}>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,.4)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
        {label}
      </div>
      {payload.map(p => (
        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: p.color, boxShadow: `0 0 6px ${p.color}`, flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", flex: 1 }}>{p.name}</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontVariantNumeric: "tabular-nums", paddingLeft: 16 }}>
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

/* ── inject styles ── */
function injectStyles() {
  if (document.getElementById("sq5-styles")) return;
  const s = document.createElement("style");
  s.id = "sq5-styles";
  s.textContent = `
    @keyframes sq5-up    { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
    @keyframes sq5-in    { from{opacity:0} to{opacity:1} }
    @keyframes sq5-bar   { from{width:0} }
    @keyframes sq5-glow  { 0%,100%{box-shadow:0 0 0 0 rgba(255,153,0,.5)} 60%{box-shadow:0 0 0 10px rgba(255,153,0,0)} }
    @keyframes sq5-pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
    @keyframes sq5-spin  { to{transform:rotate(360deg)} }
    @keyframes sq5-count { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes sq5-shimmer {
      0%  {background-position:-800px 0}
      100%{background-position: 800px 0}
    }
    @keyframes sq5-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
    @keyframes sq5-scan  {
      from{transform:translateY(-100%); opacity:.5}
      to  {transform:translateY(400%);  opacity:0}
    }

    .sq5-kpi-card { transition:box-shadow .2s ease,transform .2s ease; }
    .sq5-kpi-card:hover {
      box-shadow:0 12px 40px rgba(0,0,0,.6),0 0 0 1px rgba(255,153,0,.15),inset 0 1px 0 rgba(255,255,255,.08) !important;
      transform:translateY(-2px);
    }
    .sq5-table-row { transition:background .12s ease; cursor:pointer; }
    .sq5-table-row:hover { background:rgba(255,153,0,.05) !important; }
    .sq5-city-row { transition:background .12s ease; cursor:pointer; }
    .sq5-city-row:hover { background:rgba(255,255,255,.03) !important; }
    .sq5-nav-btn { transition:all .15s ease; }
    .sq5-nav-btn:hover:not(:disabled) {
      background:var(--mm-accent) !important;
      color:#000 !important;
      border-color:var(--mm-accent) !important;
    }
    .sq5-tab-btn { transition:all .15s ease; }
    .sq5-tab-btn:hover { opacity:.8; }
    .sq5-skel {
      background:linear-gradient(90deg,rgba(255,255,255,.04) 25%,rgba(255,255,255,.07) 50%,rgba(255,255,255,.04) 75%);
      background-size:800px 100%;
      animation:sq5-shimmer 1.5s infinite linear;
      border-radius:5px;
    }
  `;
  document.head.appendChild(s);
}

export default function StatusQuo() {
  const { filters } = useOutletContext();
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState(null);
  const [visibleMonthStart, setVisibleMonthStart] = useState(0);
  const [cityViewMode, setCityViewMode] = useState("total");
  const [kpiVisible, setKpiVisible] = useState(false);
  const kpiRef = useRef(null);
  const MONTHS_PER_PAGE = 6;

  useEffect(() => { injectStyles(); }, []);

  // useEffect(() => {
  //   Papa.parse(`${import.meta.env.BASE_URL}data/forecast_2_months.csv`, {
  //     download:true, header:true,
  //     complete:r=>{ setAllData(r.data.filter(d=>d.SKU&&d.Month&&d.Sales_Units)); setLoading(false); },
  //     error:()=>setLoading(false),
  //   });
  // }, []);

  //   fetch(`${NGROK_URL}/get_forecast_csv`, {
  //     headers: { "ngrok-skip-browser-warning": "true" },
  //     signal: AbortSignal.timeout(8000),
  //   })
  //     .then(res => { if (!res.ok) throw new Error("non-OK"); return res.json(); })
  //     .then(rows => {
  //       const formatted = rows.filter(d => d.SKU && d.Month && d.Actual_Sales);
  //       if (formatted.length > 0) {
  //         setAllData(formatted);
  //         setLoading(false);
  //       } else {
  //         loadLocal();
  //       }
  //     })
  //     .catch(() => loadLocal());
  // }, []);


  useEffect(() => {
    fetch(`${NGROK_URL}/get_forecast_csv`, {
      headers: { "ngrok-skip-browser-warning": "true" },
      signal: AbortSignal.timeout(8000),
    })
      .then(res => { if (!res.ok) throw new Error("non-OK"); return res.json(); })
      .then(rows => {
        const formatted = rows.filter(d => d.SKU && d.Month && d.Sales_Units);
        if (formatted.length > 0) {
          setAllData(formatted);
          setLoading(false);
        } else {
          loadLocal();
        }
      })
      .catch(() => loadLocal());
  }, []);

  useEffect(() => { setSelectedSku(null); setVisibleMonthStart(0); }, [filters]);

  useEffect(() => {
    if (!kpiRef.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setKpiVisible(true); }, { threshold: .3 });
    obs.observe(kpiRef.current);
    return () => obs.disconnect();
  }, [loading]);

  const filtered = useMemo(() => allData.filter(r => {
    if (filters.SKU && filters.SKU !== "ALL" && r.SKU !== filters.SKU) return false;
    if (filters.Channel && filters.Channel !== "ALL" && r.Channel !== filters.Channel) return false;
    if (filters.City && filters.City !== "ALL" && r.City !== filters.City) return false;
    if (filters.Distributor && filters.Distributor !== "ALL" && r.Distributor !== filters.Distributor) return false;
    return true;
  }), [allData, filters]);

  const months = useMemo(() => [...new Set(filtered.map(r => r.Month.slice(0, 7)))].sort(), [filtered]);
  const skus = useMemo(() => [...new Set(filtered.map(r => r.SKU))].sort(), [filtered]);

  const pivot = useMemo(() => {
    const map = {};
    for (const r of filtered) {
      const sku = r.SKU, mo = r.Month.slice(0, 7), val = parseFloat(r.Sales_Units) || 0;  // ← was Sales_Units
      if (!map[sku]) map[sku] = {};
      map[sku][mo] = (map[sku][mo] || 0) + val;
    }
    return map;
  }, [filtered]);

  const allVals = useMemo(() => Object.values(pivot).flatMap(m => Object.values(m)), [pivot]);
  const sortedV = useMemo(() => [...allVals].sort((a, b) => a - b), [allVals]);
  const p90 = sortedV[Math.floor(sortedV.length * .9)] ?? 0;
  const p75 = sortedV[Math.floor(sortedV.length * .75)] ?? 0;

  const visibleMonths = months.slice(visibleMonthStart, visibleMonthStart + MONTHS_PER_PAGE);
  const canPrev = visibleMonthStart > 0;
  const canNext = visibleMonthStart + MONTHS_PER_PAGE < months.length;

  const chartRows = useMemo(() =>
    selectedSku ? filtered.filter(r => r.SKU === selectedSku) : filtered,
    [filtered, selectedSku]);

  const chartData = useMemo(() => visibleMonths.map(m => {
    const actual = chartRows
      .filter(r => r.Month.slice(0, 7) === m)
      .reduce((s, r) => s + (parseFloat(r.Sales_Units) || 0), 0);  // ← was Sales_Units
    return { month: fmtMonth(m), actual: Math.round(actual), forecast: Math.round(actual * .88) };
  }), [visibleMonths, chartRows]);

  const skuLabel = filters.SKU && filters.SKU !== "ALL" ? filters.SKU : "All Products";

  /* KPI count-up */
  const totalRecs = useCountUp(filtered.length, kpiVisible);
  const avgSales = useCountUp(
    chartData.length > 0 ? Math.round(chartData.reduce((s, d) => s + d.actual, 0) / chartData.length) : 0,
    kpiVisible
  );

  /* ── KPI cards data ── */
  const kpis = [
    { label: "Total Records", value: kpiVisible ? totalRecs.toLocaleString() : "—", color: "var(--mm-accent)", icon: "⬛", glow: "rgba(255,153,0,.25)" },
    { label: "Products", value: skus.length, color: "var(--mm-blue)", icon: "◆", glow: "rgba(6,182,212,.2)" },
    { label: "Months", value: months.length, color: "var(--mm-green)", icon: "◉", glow: "rgba(16,185,129,.2)" },
    { label: "Avg Sales / Mo", value: kpiVisible ? avgSales.toLocaleString() : "—", color: "var(--mm-amber)", icon: "▲", glow: "rgba(245,158,11,.2)" },
  ];

  return (
    <div className="mm-page" style={{ fontFamily: "'Inter',sans-serif" }}>
      <div className="mm-main">

        {/* ══ HERO ══ */}
        <div style={{ marginBottom: 24, animation: "sq5-up .45s ease both" }}>
          <div className="mm-label">The Problem</div>
          <h1 style={{
            fontSize: 30, fontWeight: 900, letterSpacing: "-0.04em",
            color: "var(--mm-text)", lineHeight: 1.1, marginBottom: 10,
          }}>
            How demand forecasting<br />
            <span style={{
              background: "linear-gradient(135deg,#FF9900 0%,#FFB700 50%,#FF6B35 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              works today
            </span>
          </h1>
          <p style={{
            fontSize: 13, color: "var(--mm-text-muted)", lineHeight: 1.75,
            maxWidth: 520, fontWeight: 400,
          }}>
            A black-box ML model produces numbers in a spreadsheet. Planners override with gut feel.
            When forecasts miss, nobody can explain why. The feedback loop to fix the model takes months.
          </p>
        </div>

        {/* ══ LOADING ══ */}
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} style={{ height: 90, borderRadius: 14, overflow: "hidden", position: "relative", background: "var(--mm-surface)", border: "1px solid var(--mm-border)" }}>
                <div className="sq5-skel" style={{ position: "absolute", inset: 0 }} />
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <>
            {/* ══ KPI STRIP ══ */}
            <div ref={kpiRef} style={{
              display: "grid", gridTemplateColumns: "repeat(4,1fr)",
              gap: 12, marginBottom: 20,
              animation: "sq5-up .4s .04s ease both",
            }}>
              {kpis.map(({ label, value, color, glow }, i) => (
                <div key={label} className="sq5-kpi-card" style={{
                  background: "var(--mm-surface)",
                  border: "1px solid var(--mm-border)",
                  borderRadius: 14, padding: "16px 18px",
                  position: "relative", overflow: "hidden",
                  boxShadow: `0 4px 16px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.06)`,
                }}>
                  {/* Top glow line */}
                  <div style={{
                    position: "absolute", top: 0, left: 0, right: 0, height: 2,
                    background: `linear-gradient(90deg,transparent,${color},transparent)`,
                    opacity: .7,
                  }} />
                  {/* Subtle bg glow */}
                  <div style={{
                    position: "absolute", top: -30, right: -30, width: 80, height: 80,
                    borderRadius: "50%", background: glow,
                    filter: "blur(20px)", pointerEvents: "none",
                  }} />
                  <div style={{
                    fontSize: 9, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.12em", color: "var(--mm-text-hint)", marginBottom: 8,
                  }}>
                    {label}
                  </div>
                  <div style={{
                    fontSize: 26, fontWeight: 900, color,
                    letterSpacing: "-0.04em", lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                    animation: kpiVisible ? `sq5-count .45s ease ${i * .07}s both` : "none",
                  }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* ══ HERO CHART (full width) ══ */}
            <div style={{
              background: "var(--mm-surface)",
              border: "1px solid var(--mm-border)",
              borderRadius: 16, overflow: "hidden", marginBottom: 16,
              boxShadow: "0 8px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.06)",
              animation: "sq5-up .4s .08s ease both",
              position: "relative",
            }}>
              {/* Scan line */}
              <div style={{
                position: "absolute", left: 0, right: 0, height: 1,
                background: "linear-gradient(90deg,transparent,rgba(255,153,0,.3),transparent)",
                animation: "sq5-scan 4s ease infinite", pointerEvents: "none", zIndex: 2,
              }} />

              {/* Chart header */}
              <div style={{
                padding: "14px 20px",
                borderBottom: "1px solid var(--mm-border)",
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                background: "linear-gradient(180deg,rgba(255,255,255,.03) 0%,transparent 100%)",
              }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 3 }}>
                    {selectedSku || skuLabel} — Actual vs. Forecasted
                  </div>
                  <div style={{ fontSize: 10, color: "var(--mm-text-hint)" }}>
                    {visibleMonths[0] ? `${fmtMonth(visibleMonths[0])} – ${fmtMonth(visibleMonths[visibleMonths.length - 1])}` : "—"} · {[filters.Channel, filters.City, filters.Distributor].filter(v => v && v !== "ALL").join(" · ") || "All channels"}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--mm-accent)", animation: "sq5-pulse 2s ease infinite", boxShadow: "0 0 8px var(--mm-accent)" }} />
                  <span style={{ fontSize: 10, color: "var(--mm-accent)", fontWeight: 600 }}>Live · synced to table</span>
                </div>
              </div>

              <div style={{ padding: "16px 20px 12px" }}>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                    <defs>
                      <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF9900" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#FF9900" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="1 6" stroke="rgba(255,255,255,.06)" vertical={false} />
                    <XAxis dataKey="month"
                      tick={{ fontSize: 10, fill: "rgba(255,255,255,.35)", fontFamily: "Inter", fontWeight: 500 }}
                      axisLine={false} tickLine={false} height={28}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "rgba(255,255,255,.3)", fontFamily: "Inter" }}
                      axisLine={false} tickLine={false} width={46}
                      tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
                    />
                    <Tooltip content={<GlassTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 10, fontFamily: "Inter", paddingTop: 6 }} />
                    <Area type="monotone" dataKey="actual" name="Actual Sales"
                      stroke="#FF9900" strokeWidth={2.5} fill="url(#gradActual)"
                      dot={{ r: 4, fill: "#FF9900", stroke: "#080B12", strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: "#FF9900", stroke: "#080B12", strokeWidth: 2, boxShadow: "0 0 10px #FF9900" }}
                    />
                    <Area type="monotone" dataKey="forecast" name="Forecast"
                      stroke="#06B6D4" strokeWidth={1.5} strokeDasharray="5 3" fill="url(#gradForecast)"
                      dot={{ r: 3, fill: "#06B6D4", stroke: "#080B12", strokeWidth: 2 }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Month navigator inside chart */}
              <div style={{
                padding: "10px 20px",
                borderTop: "1px solid var(--mm-border)",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "rgba(0,0,0,.2)",
              }}>
                <button className="sq5-nav-btn"
                  onClick={() => setVisibleMonthStart(v => Math.max(0, v - MONTHS_PER_PAGE))}
                  disabled={!canPrev}
                  style={{
                    border: "1px solid var(--mm-border)", background: "var(--mm-surface-2)",
                    borderRadius: 7, padding: "4px 12px", fontSize: 11, fontFamily: "Inter,sans-serif",
                    cursor: canPrev ? "pointer" : "not-allowed", opacity: canPrev ? 1 : .3,
                    color: "var(--mm-text)", fontWeight: 500,
                  }}>
                  ← Prev
                </button>
                <span style={{ fontSize: 11, color: "var(--mm-text-muted)", fontWeight: 600 }}>
                  {visibleMonths[0] ? fmtMonth(visibleMonths[0]) : ""} – {visibleMonths[visibleMonths.length - 1] ? fmtMonth(visibleMonths[visibleMonths.length - 1]) : ""}
                  <span style={{ color: "var(--mm-text-hint)", fontWeight: 400, marginLeft: 6 }}>({months.length} mo total)</span>
                </span>
                <button className="sq5-nav-btn"
                  onClick={() => setVisibleMonthStart(v => Math.min(months.length - MONTHS_PER_PAGE, v + MONTHS_PER_PAGE))}
                  disabled={!canNext}
                  style={{
                    border: "1px solid var(--mm-border)", background: "var(--mm-surface-2)",
                    borderRadius: 7, padding: "4px 12px", fontSize: 11, fontFamily: "Inter,sans-serif",
                    cursor: canNext ? "pointer" : "not-allowed", opacity: canNext ? 1 : .3,
                    color: "var(--mm-text)", fontWeight: 500,
                  }}>
                  Next →
                </button>
              </div>
            </div>

            {/* ══ TABLE ══ */}
            <div style={{
              background: "var(--mm-surface)",
              border: "1px solid var(--mm-border)",
              borderRadius: 16, overflow: "hidden", marginBottom: 16,
              boxShadow: "0 4px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.05)",
              animation: "sq5-up .4s .12s ease both",
            }}>
              <div style={{
                padding: "12px 18px",
                borderBottom: "1px solid var(--mm-border)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                background: "linear-gradient(180deg,rgba(255,255,255,.03) 0%,transparent 100%)",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "-0.015em" }}>{skuLabel} — Monthly Sales</div>
                  <div style={{ fontSize: 10, color: "var(--mm-text-hint)", marginTop: 1 }}>Click any row to focus the chart</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {[{ c: "var(--mm-amber)", l: "High" }, { c: "var(--mm-accent)", l: "Peak" }].map(({ c, l }) => (
                    <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <div style={{ width: 6, height: 6, borderRadius: 2, background: c, boxShadow: `0 0 5px ${c}` }} />
                      <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)" }}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead style={{ position: "sticky", top: 0, zIndex: 2 }}>
                    <tr style={{ background: "var(--mm-surface-2)" }}>
                      <th style={{ padding: "8px 14px", textAlign: "left", color: "var(--mm-text-hint)", fontWeight: 700, borderBottom: "1px solid var(--mm-border)", minWidth: 140, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Product
                      </th>
                      {visibleMonths.map(m => (
                        <th key={m} style={{ padding: "8px 12px", textAlign: "right", color: "var(--mm-text-hint)", fontWeight: 500, borderBottom: "1px solid var(--mm-border)", whiteSpace: "nowrap", fontSize: 10 }}>
                          {fmtMonth(m)}
                        </th>
                      ))}
                      <th style={{ padding: "8px 12px", textAlign: "right", color: "var(--mm-text-hint)", fontWeight: 700, borderBottom: "1px solid var(--mm-border)", whiteSpace: "nowrap", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {skus.length === 0 ? (
                      <tr><td colSpan={visibleMonths.length + 2} style={{ padding: 28, textAlign: "center", color: "var(--mm-text-hint)", fontSize: 12 }}>No data for selected filters</td></tr>
                    ) : skus.map((sku, i) => {
                      const rowTotal = months.reduce((s, m) => s + (pivot[sku]?.[m] ?? 0), 0);
                      const isSel = selectedSku === sku;
                      return (
                        <tr key={sku} className="sq5-table-row"
                          onClick={() => setSelectedSku(isSel ? null : sku)}
                          style={{
                            borderBottom: "1px solid var(--mm-border-light)",
                            background: isSel ? "rgba(255,153,0,.07)" : i % 2 === 0 ? "transparent" : "rgba(255,255,255,.015)",
                            outline: isSel ? "1px solid rgba(255,153,0,.3)" : "none",
                            outlineOffset: -1,
                          }}>
                          <td style={{ padding: "7px 14px", fontWeight: isSel ? 700 : 500, color: isSel ? "var(--mm-accent)" : "var(--mm-text)", whiteSpace: "nowrap" }} title={sku}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                              {isSel && <div style={{ width: 3, height: 14, background: "var(--mm-accent)", borderRadius: 2, flexShrink: 0, boxShadow: "0 0 6px var(--mm-accent)" }} />}
                              {sku.length > 20 ? sku.slice(0, 19) + "…" : sku}
                            </div>
                          </td>
                          {visibleMonths.map(m => {
                            const val = Math.round(pivot[sku]?.[m] ?? 0);
                            const isPeak = val >= p90, isHigh = val >= p75 && !isPeak;
                            return (
                              <td key={m} style={{
                                padding: "7px 12px", textAlign: "right",
                                fontWeight: isPeak || isHigh ? 700 : 400,
                                color: isPeak ? "var(--mm-accent)" : isHigh ? "var(--mm-amber)" : "var(--mm-text-muted)",
                                background: isPeak ? "rgba(255,153,0,.08)" : isHigh ? "rgba(245,158,11,.06)" : "transparent",
                                fontVariantNumeric: "tabular-nums",
                              }}>
                                {val > 0 ? val.toLocaleString() : <span style={{ color: "rgba(255,255,255,.15)" }}>—</span>}
                              </td>
                            );
                          })}
                          <td style={{ padding: "7px 12px", textAlign: "right", fontWeight: 700, color: isSel ? "var(--mm-accent)" : "var(--mm-text)", borderLeft: "1px solid var(--mm-border-light)", fontVariantNumeric: "tabular-nums" }}>
                            {Math.round(rowTotal).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {skus.length > 0 && (
                    <tfoot>
                      <tr style={{ background: "rgba(255,153,0,.04)", borderTop: "1px solid rgba(255,153,0,.15)" }}>
                        <td style={{ padding: "7px 14px", fontWeight: 800, fontSize: 11, color: "var(--mm-text)" }}>Grand Total</td>
                        {visibleMonths.map(m => {
                          const tot = skus.reduce((s, sk) => s + (pivot[sk]?.[m] ?? 0), 0);
                          return <td key={m} style={{ padding: "7px 12px", textAlign: "right", fontWeight: 700, fontSize: 11, color: "var(--mm-text)", fontVariantNumeric: "tabular-nums" }}>{Math.round(tot).toLocaleString()}</td>;
                        })}
                        <td style={{ padding: "7px 12px", textAlign: "right", fontWeight: 800, fontSize: 11, color: "var(--mm-accent)", borderLeft: "1px solid var(--mm-border-light)", fontVariantNumeric: "tabular-nums" }}>
                          {Math.round(skus.reduce((s, sk) => s + months.reduce((ss, m) => ss + (pivot[sk]?.[m] ?? 0), 0), 0)).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            ══ TOP 10 CITIES ══
            {(() => {
              const skuFor = filters.SKU && filters.SKU !== "ALL" ? filters.SKU : (skus[0] || null);
              if (!skuFor) return null;

              const cityRows = allData.filter(r => {
                if (r.SKU !== skuFor) return false;
                if (filters.Channel && filters.Channel !== "ALL" && r.Channel !== filters.Channel) return false;
                if (filters.Distributor && filters.Distributor !== "ALL" && r.Distributor !== filters.Distributor) return false;
                return true;
              });

              const allMonths = [...new Set(cityRows.map(r => r.Month.slice(0, 7)))].sort();
              const mid = Math.floor(allMonths.length / 2);
              const first = new Set(allMonths.slice(0, mid));
              const second = new Set(allMonths.slice(mid));
              const cityMap = {}, cityF = {}, cityS = {};

              for (const r of cityRows) {
                const mo = r.Month.slice(0, 7), val = parseFloat(r.Sales_Units) || 0;
                cityMap[r.City] = (cityMap[r.City] || 0) + val;
                if (first.has(mo)) cityF[r.City] = (cityF[r.City] || 0) + val;
                if (second.has(mo)) cityS[r.City] = (cityS[r.City] || 0) + val;
              }

              const totalAll = Object.values(cityMap).reduce((s, v) => s + v, 0);
              const moCount = allMonths.length || 1;

              const top10 = Object.entries(cityMap)
                .sort((a, b) => b[1] - a[1]).slice(0, 10)
                .map(([city, sales], i) => {
                  const f = cityF[city] || 0, sc = cityS[city] || 0;
                  const trend = f === 0 ? 0 : ((sc - f) / f) * 100;
                  return {
                    city, sales: Math.round(sales),
                    avgMonthly: Math.round(sales / moCount),
                    pct: totalAll > 0 ? ((sales / totalAll) * 100).toFixed(1) : "0.0",
                    trend: Math.round(trend), rank: i + 1,
                  };
                });

              if (!top10.length) return null;

              const dispVals = top10.map(d => cityViewMode === "avg" ? d.avgMonthly : d.sales);
              const maxV = Math.max(...dispVals) || 1;
              const selCity = filters.City && filters.City !== "ALL" ? filters.City : null;

              const barColor = (rank, hl) => {
                if (hl) return "#FF9900";
                if (rank <= 3) return "rgba(255,255,255,.85)";
                if (rank >= 8) return "rgba(255,255,255,.2)";
                return "rgba(255,255,255,.45)";
              };

              // return (
              //   <div style={{
              //     background:"var(--mm-surface)",
              //     border:"1px solid var(--mm-border)",
              //     borderRadius:16,overflow:"hidden",
              //     boxShadow:"0 4px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.05)",
              //     animation:"sq5-up .4s .16s ease both",
              //   }}>
              //     {/* Header */}
              //     <div style={{
              //       padding:"12px 20px",
              //       borderBottom:"1px solid var(--mm-border)",
              //       display:"flex",justifyContent:"space-between",alignItems:"center",
              //       background:"linear-gradient(180deg,rgba(255,255,255,.03) 0%,transparent 100%)",
              //     }}>
              //       <div style={{display:"flex",alignItems:"center",gap:10}}>
              //         <div style={{fontSize:13,fontWeight:700,letterSpacing:"-0.015em"}}>
              //           Top 10 Cities — {skuFor}
              //         </div>
              //         {selCity&&(
              //           <div style={{
              //             fontSize:9,padding:"2px 9px",borderRadius:20,fontWeight:700,
              //             background:"var(--mm-accent-soft)",border:"1px solid var(--mm-accent-mid)",
              //             color:"var(--mm-accent)",letterSpacing:"0.04em",textTransform:"uppercase",
              //           }}>
              //             ● {selCity}
              //           </div>
              //         )}
              //       </div>
              //       <div style={{display:"flex",alignItems:"center",gap:10}}>
              //         {/* Toggle */}
              //         <div style={{
              //           display:"flex",background:"var(--mm-surface-2)",
              //           borderRadius:8,padding:2,gap:2,
              //           border:"1px solid var(--mm-border)",
              //         }}>
              //           {[{k:"total",l:"Total"},{k:"avg",l:"Avg / Mo"}].map(({k,l})=>(
              //             <button key={k} className="sq5-tab-btn"
              //               onClick={()=>setCityViewMode(k)}
              //               style={{
              //                 padding:"4px 12px",border:"none",borderRadius:6,cursor:"pointer",
              //                 fontFamily:"Inter,sans-serif",fontSize:11,fontWeight:600,
              //                 background:cityViewMode===k?"var(--mm-accent)":"transparent",
              //                 color:cityViewMode===k?"#000":"var(--mm-text-muted)",
              //                 boxShadow:cityViewMode===k?"0 2px 8px rgba(255,153,0,.3)":"none",
              //                 transition:"all .15s ease",
              //               }}>{l}</button>
              //           ))}
              //         </div>
              //         <span style={{fontSize:10,color:"var(--mm-text-hint)"}}>
              //           {filters.Channel!=="ALL"?filters.Channel:"All channels"} · {filters.Distributor!=="ALL"?filters.Distributor:"All distributors"}
              //         </span>
              //       </div>
              //     </div>

              //     {/* Legend */}
              //     <div style={{
              //       padding:"7px 20px 5px",
              //       borderBottom:"1px solid var(--mm-border-light)",
              //       display:"flex",gap:14,alignItems:"center",
              //     }}>
              //       {[
              //         {c:"rgba(255,255,255,.85)",l:"Top 3"},
              //         {c:"rgba(255,255,255,.45)",l:"Mid tier"},
              //         {c:"rgba(255,255,255,.2)", l:"Lower tier"},
              //         {c:"#FF9900",              l:"Selected"},
              //       ].map(({c,l})=>(
              //         <div key={l} style={{display:"flex",alignItems:"center",gap:5}}>
              //           <div style={{width:8,height:8,borderRadius:2,background:c}}/>
              //           <span style={{fontSize:9,color:"var(--mm-text-hint)",fontWeight:600}}>{l}</span>
              //         </div>
              //       ))}
              //       <div style={{marginLeft:"auto",fontSize:9,color:"var(--mm-text-hint)"}}>
              //         Trend = 2nd half vs 1st half
              //       </div>
              //     </div>

              //     {/* Column headers */}
              //     <div style={{padding:"8px 20px 2px",display:"grid",gridTemplateColumns:"22px 120px 1fr 88px 60px 60px",gap:10,alignItems:"center"}}>
              //       {["","City",cityViewMode==="avg"?"Avg Monthly":"Total Sales",cityViewMode==="avg"?"Avg/mo":"Total","Share","Trend"].map((h,i)=>(
              //         <div key={i} style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em",color:"var(--mm-text-hint)",textAlign:i>=3?"right":i===2?"left":"right"}}>
              //           {h}
              //         </div>
              //       ))}
              //     </div>

              //     {/* Rows */}
              //     <div style={{padding:"4px 20px 16px"}}>
              //       {top10.map(({city,sales,avgMonthly,pct,trend,rank})=>{
              //         const isHl=selCity===city;
              //         const isTop3=rank<=3;
              //         const bc=barColor(rank,isHl);
              //         const dispV=cityViewMode==="avg"?avgMonthly:sales;
              //         const barW=Math.round((dispV/maxV)*100);
              //         const tUp=trend>0,tFlat=trend===0||isNaN(trend);

              //         return (
              //           <div key={city} className="sq5-city-row"
              //             title={`Click to highlight ${city}`}
              //             style={{
              //               display:"grid",gridTemplateColumns:"22px 120px 1fr 88px 60px 60px",
              //               alignItems:"center",gap:10,marginBottom:9,
              //               cursor:"pointer",borderRadius:8,padding:"4px 2px",
              //               background:isHl?"rgba(255,153,0,.05)":"transparent",
              //               transition:"background .12s",
              //             }}>

              //             {/* Rank badge */}
              //             <div style={{
              //               width:20,height:20,borderRadius:5,flexShrink:0,
              //               display:"flex",alignItems:"center",justifyContent:"center",
              //               fontSize:9,fontWeight:800,
              //               background:isTop3?"rgba(255,255,255,.12)":"transparent",
              //               color:isTop3?"var(--mm-text)":"transparent",
              //               border:isTop3?"1px solid rgba(255,255,255,.1)":"none",
              //             }}>
              //               {isTop3?rank:""}
              //             </div>

              //             {/* City */}
              //             <div style={{
              //               fontSize:12,
              //               fontWeight:isHl?700:isTop3?600:400,
              //               color:isHl?"var(--mm-accent)":isTop3?"var(--mm-text)":"var(--mm-text-muted)",
              //               textAlign:"right",whiteSpace:"nowrap",
              //               overflow:"hidden",textOverflow:"ellipsis",
              //             }}>
              //               {city}
              //             </div>

              //             {/* Bar */}
              //             <div style={{height:6,background:"rgba(255,255,255,.06)",borderRadius:3,overflow:"hidden"}}>
              //               <div style={{
              //                 height:"100%",borderRadius:3,
              //                 background:isHl?"linear-gradient(90deg,#FF9900,#FFB700)":bc,
              //                 width:`${barW}%`,
              //                 transition:"width .5s ease",
              //                 boxShadow:isHl?"0 0 8px rgba(255,153,0,.5)":"none",
              //               }}/>
              //             </div>

              //             {/* Value */}
              //             <div style={{
              //               fontSize:12,fontWeight:isHl||isTop3?700:400,
              //               color:isHl?"var(--mm-accent)":isTop3?"var(--mm-text)":"var(--mm-text-muted)",
              //               textAlign:"right",fontVariantNumeric:"tabular-nums",
              //             }}>
              //               {dispV.toLocaleString()}
              //             </div>

              //             {/* Share */}
              //             <div style={{fontSize:11,color:"var(--mm-text-hint)",textAlign:"right",fontVariantNumeric:"tabular-nums"}}>
              //               {pct}%
              //             </div>

              //             {/* Trend */}
              //             <div style={{
              //               fontSize:11,fontWeight:700,textAlign:"right",
              //               color:tFlat?"var(--mm-text-hint)":tUp?"var(--mm-green)":"var(--mm-red)",
              //             }}>
              //               {tFlat?"—":`${tUp?"▲":"▼"} ${Math.abs(trend)}%`}
              //             </div>
              //           </div>
              //         );
              //       })}
              //     </div>

              //     {/* Footer */}
              //     {/* <div style={{
              //       padding:"9px 20px",
              //       borderTop:"1px solid var(--mm-border-light)",
              //       background:"rgba(0,0,0,.2)",
              //       display:"flex",alignItems:"center",gap:24,
              //     }}>
              //       <div style={{fontSize:10,color:"var(--mm-text-hint)"}}>
              //         Top 10 represent{" "}
              //         <span style={{fontWeight:800,color:"var(--mm-text)"}}>
              //           {totalAll>0?((top10.reduce((s,d)=>s+d.sales,0)/totalAll)*100).toFixed(1):"—"}%
              //         </span>{" "}
              //         of total SKU sales
              //       </div>
              //       <div style={{marginLeft:"auto",fontSize:10,color:"var(--mm-text-hint)"}}>
              //         Click a row to highlight that city
              //       </div>
              //     </div> */}
              //   </div>
              // );
            })()}
          </>
        )}
      </div>

      {/* ══ SIDEBAR ══ */}
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header">
          <div className="mm-panel-avatar" style={{
            background: "linear-gradient(135deg,#4A5568 0%,#2D3748 100%)",
          }}>I</div>
          <div>
            <div className="mm-panel-name">Demand Planner's Reality</div>
            <div className="mm-panel-sub">Observations · 2023–2025</div>
          </div>
        </div>

        {/* Active filters */}
        <div className="mm-stat-block">
          <div className="mm-stat-label">Active Filters</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0, borderRadius: 9, overflow: "hidden", border: "1px solid var(--mm-border)", marginTop: 8 }}>
            {[{ k: "SKU", v: filters.SKU }, { k: "Channel", v: filters.Channel }, { k: "City", v: filters.City }, { k: "Distributor", v: filters.Distributor }].map(({ k, v }, i) => {
              const active = v && v !== "ALL";
              return (
                <div key={k} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "8px 12px", fontSize: 11,
                  background: active ? "rgba(255,153,0,.05)" : "transparent",
                  borderBottom: i < 3 ? "1px solid var(--mm-border-light)" : "none",
                }}>
                  <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--mm-text-hint)" }}>{k}</span>
                  <span style={{ fontWeight: 700, color: active ? "var(--mm-accent)" : "var(--mm-text-hint)", fontSize: 11, maxWidth: 120, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {active ? v : "All"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mm-divider" />

        {[
          {
            label: "Model Accuracy", value: "72%",
            // vColor: "var(--mm-text)", desc: "MAPE over 18 months. 47 manual overrides — none tracked.",
            // bar: 72, barColor: "linear-gradient(90deg,var(--mm-green),#34D399)",
          }
          // },
          // {
          //   label:"Unexplained Misses", value:"12",
          //   vColor:"var(--mm-accent)", desc:"Periods where actual deviated >20% from forecast. No root cause.",
          //   bar:null,
          // },
          // {
          //   label:"Time to Fix", value:"~3 mo",
          //   vColor:"var(--mm-text)", desc:"Average lag between error detection and model retraining.",
          //   bar:null,
          // },
        ].map(({ label, value, vColor, desc, bar, barColor }, i) => (
          <div key={label}>
            <div className="mm-stat-block">
              <div className="mm-stat-label">{label}</div>
              <div className="mm-stat-value" style={{ color: vColor }}>{value}</div>
              <div className="mm-stat-desc">{desc}</div>
              {bar !== null && (
                <div style={{ marginTop: 8, height: 3, background: "rgba(255,255,255,.06)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${bar}%`, background: barColor, borderRadius: 2 }} />
                </div>
              )}
            </div>
            {i < 2 && <div className="mm-divider" />}
          </div>
        ))}
      </aside>
    </div>
  );
}