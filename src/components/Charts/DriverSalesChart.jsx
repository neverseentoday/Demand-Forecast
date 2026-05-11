import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceArea, Label
} from "recharts";


const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

// ── Custom tooltip ────────────────────────────────────────────────
function GlassTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  const isAnomaly = data.isAnomaly;
  const anomaly = data.anomalyDetails;

  return (
    <div style={{
      background: "rgba(10,12,20,0.95)", border: "1px solid rgba(232,89,60,0.3)",
      borderRadius: 12, padding: "14px 18px", boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
      backdropFilter: "blur(20px)", zIndex: 100, minWidth: 180,
    }}>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
        {label}
      </div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, boxShadow: `0 0 8px ${p.color}` }} />
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", flex: 1 }}>{p.name}</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>
            {p.value?.toLocaleString()}
          </span>
        </div>
      ))}

      {isAnomaly && anomaly && (
        <div style={{
          marginTop: 12, paddingTop: 12,
          borderTop: "1px solid rgba(232,89,60,0.2)",
          animation: "reg-fade-up 0.3s ease forwards"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <span style={{ fontSize: 14 }}>⚠️</span>
            <div style={{ fontSize: 9, fontWeight: 900, color: "var(--mm-accent)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Anomaly Detected
            </div>
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.9)", lineHeight: 1.5, marginBottom: 8, fontWeight: 500 }}>
            {anomaly.reason}
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {anomaly.deviation_pct != null && (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 8, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", fontWeight: 700 }}>Deviation</span>
                <span style={{ fontSize: 11, color: "var(--mm-accent)", fontWeight: 800 }}>{anomaly.deviation_pct > 0 ? "+" : ""}{anomaly.deviation_pct}%</span>
              </div>
            )}
            {anomaly.z_score != null && (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 8, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", fontWeight: 700 }}>Z-Score</span>
                <span style={{ fontSize: 11, color: "#fff", fontWeight: 800 }}>{anomaly.z_score}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Anomaly & Dip Dots ───────────────────────────────────────────
function SpecialDot(props) {
  const { cx, cy, payload } = props;

  if (payload.isAnomaly) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={10} fill="rgba(232,89,60,0.12)" />
        <circle cx={cx} cy={cy} r={6} fill="#fff" stroke="#E8593C" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={2.5} fill="#E8593C" />
        <text x={cx} y={cy - 15} textAnchor="middle" style={{ fontSize: 9, fontWeight: 800, fill: "#E8593C", letterSpacing: "0.05em" }}>ANOMALY</text>
      </g>
    );
  }

  if (payload.isLowest) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={10} fill="rgba(6,182,212,0.12)" />
        <circle cx={cx} cy={cy} r={6} fill="#fff" stroke="#06B6D4" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={2.5} fill="#06B6D4" />
        <text x={cx} y={cy + 22} textAnchor="middle" style={{ fontSize: 9, fontWeight: 800, fill: "#06B6D4", letterSpacing: "0.05em" }}>LOWEST</text>
      </g>
    );
  }

  if (payload.isHighest) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={10} fill="rgba(245,158,11,0.12)" />
        <circle cx={cx} cy={cy} r={6} fill="#fff" stroke="#F59E0B" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={2.5} fill="#F59E0B" />
        <text x={cx} y={cy - 15} textAnchor="middle" style={{ fontSize: 9, fontWeight: 800, fill: "#F59E0B", letterSpacing: "0.05em" }}>HIGHEST</text>
      </g>
    );
  }

  return null;
}

export default function DriverSalesChart({ itemId, anomalyData = [], showRootCause = false, initialData = null }) {
  const [chartData, setChartData] = useState([]);
  const [highlightMonths, setHighlightMonths] = useState([]);

  useEffect(() => {
    if (!itemId) return;

    function finalizeData(dataRows) {
      if (!dataRows || dataRows.length === 0) {
        setChartData([]);
        return;
      }

      // Handle anomalies mapping
      let anomalyMap = {};
      if (anomalyData && Array.isArray(anomalyData)) {
        anomalyData.forEach(a => {
          anomalyMap[a.Month] = a;
        });
        setHighlightMonths(Object.keys(anomalyMap));
      } else {
        setHighlightMonths([]);
      }

      // Normalise rows — backend now sends "YYYY-MM-DD"
      const formatted = dataRows
        .filter(r => {
          const m = r.Month || r.month || "";
          return m && m !== "NaT" && m !== "null" && m !== "None" && m.trim() !== "";
        })
        .map(r => {
          const monthRaw = r.Month || r.month || "";
          let monthKey = monthRaw;

          // Handle YYYY-MM-DD → YYYY-MM
          if (/^\d{4}-\d{2}-\d{2}$/.test(monthRaw)) {
            monthKey = monthRaw.slice(0, 7);
          }
          // Handle DD-MM-YYYY (Backup)
          else if (/^\d{2}-\d{2}-\d{4}$/.test(monthRaw)) {
            const parts = monthRaw.split("-");
            if (parts.length === 3) {
              const [dd, mm, yyyy] = parts;
              monthKey = `${yyyy}-${mm}`;
            }
          }

          return {
            month: monthKey,
            sales: parseFloat(r.Sales_Unit || r.Sales_Units || r.sales || 0),
          };
        })
        .filter(d => d.month <= "2025-09"); // Cutoff at September 2025

      // Sort chronologically
      formatted.sort((a, b) => a.month.localeCompare(b.month));

      // Take latest 33
      const latest33 = formatted.slice(-33);

      // Mark anomalies
      const final = latest33.map(d => ({
        ...d,
        isAnomaly: !!anomalyMap[d.month],
        anomalyDetails: anomalyMap[d.month] || null
      }));

      // Find the absolute lowest and highest points to mark them specifically
      const minSales = Math.min(...final.map(d => d.sales));
      const maxSales = Math.max(...final.map(d => d.sales));

      const finalWithPeaks = final.map(d => ({
        ...d,
        isLowest: d.sales === minSales && minSales > 0,
        isHighest: d.sales === maxSales && maxSales > 0
      }));

      setChartData(finalWithPeaks);
    }

    async function loadData() {
      // 1. If we have initialData (fail-safe), use it!
      if (initialData && Array.isArray(initialData) && initialData.length > 0) {
        console.log(`📦 DriverSalesChart: Using initialData (${initialData.length} rows)`);
        finalizeData(initialData);
        return;
      }

      // 2. Try Local CSV first (Very fast Fail-Safe)
      console.log("📂 DriverSalesChart: Attempting local CSV load...");
      Papa.parse("/data/dataset_full_data.csv", {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const targetId = itemId.trim().toLowerCase();
          const filtered = results.data.filter(r =>
            r.Item_id && r.Item_id.toString().trim().toLowerCase() === targetId
          );

          if (filtered.length > 0) {
            console.log(`✅ Local CSV found ${filtered.length} rows for ${itemId}`);
            finalizeData(filtered);
          } else {
            fetchFromAPI();
          }
        },
        error: () => fetchFromAPI()
      });

      async function fetchFromAPI() {
        const fullUrl = `${NGROK_URL}/get_past_months_csv?item_id=${encodeURIComponent(itemId)}`;
        console.log("🔗 Falling back to API:", fullUrl);
        try {
          const res = await fetch(fullUrl, { headers: { "ngrok-skip-browser-warning": "true" } });
          if (!res.ok) throw new Error("API Error");
          const parsed = await res.json();
          finalizeData(Array.isArray(parsed) ? parsed : (parsed.graph_data || []));
        } catch (e) {
          console.error("❌ All data sources failed:", e);
          setChartData([]);
        }
      }
    }

    loadData();
  }, [itemId, anomalyData, initialData]);

  // Determine anomaly regions for ReferenceArea
  const anomalyRegions = [];
  let currentRegion = null;

  chartData.forEach((d, i) => {
    if (d.isAnomaly) {
      if (!currentRegion) {
        currentRegion = { start: d.month, end: d.month };
      } else {
        currentRegion.end = d.month;
      }
    } else {
      if (currentRegion) {
        anomalyRegions.push(currentRegion);
        currentRegion = null;
      }
    }
  });
  if (currentRegion) anomalyRegions.push(currentRegion);

  if (!chartData.length) {
    return (
      <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--mm-text-hint)", fontSize: 13 }}>
        No data found for {itemId}
      </div>
    );
  }

  return (
    <div style={{ height: 280, width: "100%", marginTop: 10 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E8593C" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#E8593C" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "var(--mm-text-hint)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => {
              const [y, m] = val.split("-");
              const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
              return `${names[parseInt(m) - 1]} '${y.slice(2)}`;
            }}
          />
          <YAxis
            tick={{ fill: "var(--mm-text-hint)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
          />
          <Tooltip content={<GlassTooltip />} />

          {anomalyRegions.map((region, i) => (
            <ReferenceArea
              key={i}
              x1={region.start}
              x2={region.end}
              fill="rgba(232,89,60,0.05)"
              strokeOpacity={0.3}
            >
              <Label
                value="ANOMALY"
                position="insideTop"
                style={{ fontSize: 9, fill: "#E8593C", fontWeight: 700, letterSpacing: "0.1em" }}
                offset={10}
              />
            </ReferenceArea>
          ))}

          <Area
            type="monotone"
            dataKey="sales"
            stroke="#E8593C"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorSales)"
            dot={<SpecialDot />}
            activeDot={{ r: 6, fill: "#E8593C", stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
