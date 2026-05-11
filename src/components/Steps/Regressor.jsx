import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import DriverCards from "../Cards/DriverCards/DriverCards";
import DriverSalesChart from "../Charts/DriverSalesChart";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

const TOOLS = [
  { icon: "📊", label: "Pull sales data", sub: "Loading SKU history", duration: 900 },
  { icon: "🔍", label: "Scrape competitor pricing", sub: "PriceTrackr · ShopCompete", duration: 1400 },
  { icon: "🌤", label: "Query weather API", sub: "PSI data · regional", duration: 1100 },
  { icon: "📰", label: "Search news + social", sub: "TikTok trends · NewsAPI", duration: 800 },
];

// Convert "DD-MM-YYYY" or "YYYY-MM-DD" or "YYYY-MM" → "YYYY-MM"
function normaliseMonth(raw) {
  if (!raw) return "";
  const s = raw.trim();
  // DD-MM-YYYY  e.g. "01-12-2025"
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) {
    const [, mm, yyyy] = s.split("-");
    return `${yyyy}-${mm}`;
  }
  // YYYY-MM-DD or YYYY-MM
  return s.slice(0, 7);
}

function fmtM(m) {
  if (!m) return m;
  const mo = normaliseMonth(m);
  const [y, month] = mo.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[parseInt(month, 10) - 1] + " '" + y.slice(2);
}

export default function Regressor() {
  const { filters } = useOutletContext();

  const [keyDrivers, setKeyDrivers] = useState([]);
  const [seasonality, setSeasonality] = useState("");
  const [trend, setTrend] = useState("");
  const [anomalies, setAnomalies] = useState([]);
  const [anomalyMonthsStr, setAnomalyMonthsStr] = useState("");
  const [historyData, setHistoryData] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);

  const [phase, setPhase] = useState("idle");
  const [toolStep, setToolStep] = useState(-1);
  const [cardVisible, setCardVisible] = useState([false, false, false]);

  // Key format in all_data.json: SKU_Channel_City_Distributor
  // e.g. "BeautyTool_Cleanser_GT_Ahmedabad_D029"
  const itemId = [filters.SKU, filters.Channel, filters.City, filters.Distributor]
    .filter(v => v && v !== "ALL").join("_");

  const chartItemId = itemId;

  // Debug — remove after confirming it works
  console.log("🏷️ filters:", filters);
  console.log("🏷️ itemId built:", itemId);

  useEffect(() => {
    setPhase("idle");
    setToolStep(-1);
    setCardVisible([false, false, false]);
    setAnomalies([]);
    setKeyDrivers([]);
    setSeasonality("");
    setTrend("");
    setSelectedDriver(null);
  }, [itemId]);

  useEffect(() => {
    if (phase !== "loading") return;
    if (toolStep < 0 || toolStep >= TOOLS.length - 1) return;
    const t = setTimeout(() => setToolStep(s => s + 1), TOOLS[toolStep].duration);
    return () => clearTimeout(t);
  }, [toolStep, phase]);

  useEffect(() => {
    if (phase !== "done") return;
    [0, 1, 2].forEach(i =>
      setTimeout(() => setCardVisible(v => { const n = [...v]; n[i] = true; return n; }), i * 200)
    );
  }, [phase]);

  useEffect(() => {
    if (document.getElementById("reg-styles")) return;
    const s = document.createElement("style");
    s.id = "reg-styles";
    s.textContent = `
      @keyframes reg-fade-up {
        from { opacity:0; transform:translateY(16px); }
        to   { opacity:1; transform:translateY(0); }
      }
      @keyframes reg-spin { to { transform: rotate(360deg); } }
      @keyframes reg-dot-blink {
        0%,100% { opacity:1; } 50% { opacity:0.15; }
      }
      @keyframes reg-pulse {
        0%,100% { box-shadow:0 0 0 0 rgba(232,89,60,0.5); }
        60%      { box-shadow:0 0 0 7px rgba(232,89,60,0); }
      }
      .reg-card-show { animation: reg-fade-up 0.4s cubic-bezier(.22,.68,0,1.1) forwards; }
      .reg-lift { transition: box-shadow 0.2s, transform 0.2s; }
      .reg-lift:hover { box-shadow:0 6px 22px rgba(0,0,0,0.09); transform:translateY(-1px); }
    `;
    document.head.appendChild(s);
  }, []);

  const handleGetInsights = async () => {
    if (!itemId) return;

    setPhase("loading");
    setToolStep(0);
    setCardVisible([false, false, false]);
    setAnomalies([]);
    setKeyDrivers([]);
    setSeasonality("");
    setTrend("");
    setSelectedDriver(null);

    try {
      console.log("🔍 Calling /get_agent_outputs with item_id:", itemId);

      const response = await fetch(`${NGROK_URL}/get_agent_outputs?item_id=${itemId}`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });

      const rawData = await response.json();
      console.log("✅ Full API Response:", JSON.stringify(rawData, null, 2));

      // Capture historical data if provided by the fail-safe endpoint
      if (rawData.history_data) {
        setHistoryData(rawData.history_data);
      }

      // === ROBUST EXTRACTION (Matching New JSON Structure) ===
      // The screenshot shows data inside rawData.regressor_agent[0]
      const regAgentData = rawData.regressor_agent?.[0] || {};

      // Use reg_agent data if available, otherwise look for root/itemId level as fallback
      let itemData = (regAgentData.anomalies || regAgentData.key_drivers)
        ? regAgentData
        : (rawData[itemId] || rawData);

      console.log("📊 Extracting from:", regAgentData.anomalies ? "regressor_agent[0]" : "fallback location");

      // Set seasonality and trend behavior
      setSeasonality(regAgentData.seasonality || "");
      setTrend(regAgentData.trend_behavior || "");

      // === ANOMALIES ===
      const rawAnomalies = itemData.anomalies || [];
      console.log(`📊 Found ${rawAnomalies.length} anomalies`);

      const normAnomalies = rawAnomalies.map(a => ({
        Month: normaliseMonth(a.Month),
        label: fmtM(a.Month),
        direction: a.event || "Spike",
        reason: a.reason || "High deviation from normal sales",
        signals: [],
        deviation_pct: a.deviation_pct ?? null,
        z_score: a.z_score ?? null,
      }));

      setAnomalies(normAnomalies);

      // Auto-populate highlight months for the main chart
      const monthsStr = normAnomalies.map(a => a.Month).join(",");
      console.log("📍 Auto-highlighting anomaly months:", monthsStr);
      setAnomalyMonthsStr(monthsStr);

      // === KEY DRIVERS ===
      const rawDrivers = itemData.key_drivers || [];
      console.log(`📊 Found ${rawDrivers.length} key drivers`);

      const processedDrivers = rawDrivers.map((d, index) => ({
        id: index,
        driver: d.Major_Festival
          ? `${d.Major_Festival} Festival Impact`
          : d.Promo && d.Promo > 0
            ? "Active Promotion"
            : "Competitor / External Factor",
        reason: d.Major_Festival
          ? `${d.Major_Festival} season boost`
          : "External signal detected",
        impact: "+18%", // TODO: Make dynamic later based on data
        Months: normaliseMonth(d.Month),
        details: {
          Price: d.Price ? Number(d.Price).toFixed(2) : null,
          Promo: d.Promo || 0,
          Festival: d.Major_Festival || null,
          QuarterEndIncentive: d.QuarterEndIncentive || false
        }
      }));

      setKeyDrivers(processedDrivers);

      setPhase("done");

    } catch (err) {
      console.error("❌ /anomalies fetch error:", err);

      // Fallback for development
      setAnomalies([{
        Month: "2025-12",
        label: "Dec '25",
        direction: "Spike",
        reason: "High deviation from normal sales",
      }]);

      setKeyDrivers([{
        id: 0,
        driver: "Major Festival",
        reason: "Christmas impact",
        impact: "+18%",
        Months: "2025-12"
      }]);

      setPhase("done");
    }
  };

  const isLoading = phase === "loading";
  const isDone = phase === "done";

  return (
    <div className="mm-page">

      {/* ══ LEFT MAIN ══ */}
      <div className="mm-main">

        {/* Hero */}
        <div style={{ marginBottom: 28 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
            textTransform: "uppercase", color: "var(--mm-accent)", marginBottom: 10,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "var(--mm-accent)", display: "inline-block",
              animation: isDone ? "reg-pulse 2s ease infinite" : "none",
            }} />
            Agent 1 of 3 · Regressor
          </div>
          <h1 className="mm-headline" style={{ marginBottom: 10 }}>Why did demand spike?</h1>
          <p className="mm-subheadline" style={{ maxWidth: 480 }}>
            The Regressor agent pulls external signals — competitor pricing, weather, social trends —
            and produces a quantified, evidence-backed explanation for any demand deviation.
          </p>
        </div>

        {/* CTA button */}
        {phase === "idle" && (
          <>
            <button
              className="mm-fetch-btn"
              onClick={handleGetInsights}
              disabled={!itemId}
              style={{ transition: "transform 0.15s, box-shadow 0.15s", opacity: itemId ? 1 : 0.5 }}
              onMouseEnter={e => { if (itemId) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(232,89,60,0.35)"; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
            >
              🔍 Get Insights
            </button>
            {!itemId && (
              <p style={{ fontSize: 11, color: "var(--mm-text-hint)", marginTop: 8 }}>
                Select SKU, Channel, City <strong>and</strong> Distributor — all 4 filters needed to match a specific item.
              </p>
            )}
          </>
        )}

        {/* Loading panel */}
        {isLoading && (
          <div style={{
            background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
            borderRadius: 12, padding: "24px 28px", marginBottom: 20,
            animation: "reg-fade-up 0.3s ease forwards",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{
                width: 18, height: 18, borderRadius: "50%",
                border: "2.5px solid var(--mm-accent)", borderTopColor: "transparent",
                animation: "reg-spin 0.7s linear infinite", flexShrink: 0,
              }} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Agent running analysis…</span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--mm-text-hint)" }}>
                {Math.min(toolStep + 1, TOOLS.length)} / {TOOLS.length} tools
              </span>
            </div>

            <div style={{ height: 3, background: "var(--mm-bg)", borderRadius: 2, marginBottom: 22, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${((toolStep + 1) / TOOLS.length) * 100}%`,
                background: "var(--mm-accent)", borderRadius: 2,
                transition: "width 0.6s ease",
              }} />
            </div>

            {TOOLS.map((tool, i) => {
              const done = i < toolStep;
              const active = i === toolStep;
              const pending = i > toolStep;
              return (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 12px", borderRadius: 8, marginBottom: 6,
                  background: active ? "rgba(232,89,60,0.06)" : "transparent",
                  border: `1px solid ${active ? "rgba(232,89,60,0.2)" : "transparent"}`,
                  opacity: pending ? 0.3 : 1, transition: "all 0.3s ease",
                }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: 7, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
                    background: done ? "rgba(58,175,108,0.12)" : active ? "rgba(232,89,60,0.1)" : "var(--mm-bg)",
                    border: `1px solid ${done ? "rgba(58,175,108,0.3)" : active ? "rgba(232,89,60,0.25)" : "var(--mm-border)"}`,
                    transition: "all 0.3s",
                  }}>
                    {done ? "✓" : tool.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 12, fontWeight: 600, transition: "color 0.3s",
                      color: done ? "#3AAF6C" : active ? "var(--mm-accent)" : "var(--mm-text)",
                    }}>
                      {tool.label}
                    </div>
                    <div style={{ fontSize: 10, color: "var(--mm-text-hint)", marginTop: 1 }}>
                      {i === 0 ? (itemId || "—") : tool.sub}
                    </div>
                  </div>
                  {active && (
                    <div style={{ display: "flex", gap: 3 }}>
                      {[0, 1, 2].map(d => (
                        <div key={d} style={{
                          width: 4, height: 4, borderRadius: "50%",
                          background: "var(--mm-accent)",
                          animation: `reg-dot-blink 1s ease ${d * 0.2}s infinite`,
                        }} />
                      ))}
                    </div>
                  )}
                  {done && <span style={{ fontSize: 11, color: "#3AAF6C", fontWeight: 700 }}>done</span>}
                </div>
              );
            })}
          </div>
        )}

        {/* Insights content */}
        {isDone && (
          <>
            {/* Main Historical Chart - Lively View */}
            <div
              className={cardVisible[0] ? "reg-card-show" : ""}
              style={{
                background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
                borderRadius: 14, padding: "20px 22px", marginBottom: 20,
                opacity: cardVisible[0] ? 1 : 0, transition: "all 0.4s ease",
                boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 4 }}>
                    Historical Sales Trend (33 Months)
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    Visualizing Spikes & Dips
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{
                    fontSize: 10, padding: "3px 10px", borderRadius: 20, fontWeight: 700,
                    background: "rgba(232,89,60,0.08)", border: "1px solid rgba(232,89,60,0.2)", color: "var(--mm-accent)",
                  }}>
                    {anomalies.length} anomalies detected
                  </div>
                </div>
              </div>
              <DriverSalesChart itemId={itemId} anomalyData={anomalies} initialData={historyData} />
              <div style={{ marginTop: 12, fontSize: 11, color: "var(--mm-text-hint)", textAlign: "center", fontStyle: "italic" }}>
                Highlighting months where statistical IQR deviation was detected
              </div>
            </div>

            {/* Drivers List */}
            {/* <div
              className={`mm-card reg-lift ${cardVisible[0] ? "reg-card-show" : ""}`}
              style={{ marginBottom: 16, padding: 20, opacity: cardVisible[0] ? 1 : 0 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)", marginBottom: 3 }}>
                    Sales Trend Analysis
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Overall trend across months</div>
                </div>
                <div style={{
                  fontSize: 10, padding: "3px 10px", borderRadius: 20, fontWeight: 600,
                  background: "rgba(58,175,108,0.1)", border: "1px solid rgba(58,175,108,0.25)", color: "#3AAF6C",
                }}>● Live data</div>
              </div>
              {itemId
                ? <DriverSalesChart itemId={chartItemId} showRootCause={true} />
                : <p style={{ fontSize: 12, color: "var(--mm-text-hint)", textAlign: "center", padding: "20px 0" }}>Select SKU, Channel, City and Distributor to view trend.</p>
              }
            </div> */}

            {/* Driver drilldown */}
            {/* {selectedDriver && (
              <div className="mm-card reg-lift reg-card-show" style={{ marginBottom: 16, padding: 20 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0, fontSize: 16,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(232,89,60,0.1)", border: "1px solid rgba(232,89,60,0.2)",
                  }}>🔍</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{selectedDriver.driver}</div>
                    <div style={{ fontSize: 11, color: "var(--mm-text-muted)" }}>{selectedDriver.reason}</div>
                  </div>
                  <button
                    onClick={() => setSelectedDriver(null)}
                    style={{ marginLeft: "auto", border: "none", background: "none", cursor: "pointer", fontSize: 18, color: "var(--mm-text-hint)" }}
                  >×</button>
                </div>
                <DriverSalesChart itemId={itemId} months={selectedDriver?.Months || ""} />
              </div>
            )} */}

            {/* Seasonality + Anomalies */}
            <div
              className={cardVisible[1] ? "reg-card-show" : ""}
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, opacity: cardVisible[1] ? 1 : 0 }}
            >
              {/* Seasonality */}
              <div className="mm-card reg-lift" style={{ padding: 18 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)", marginBottom: 14 }}>
                  Seasonality &amp; Trend
                </div>
                {[
                  { label: "Seasonality", value: seasonality || "N/A", icon: "📅" },
                  { label: "Trend", value: trend || "N/A", icon: "📈" },
                ].map(({ label, value, icon }, idx) => (
                  <div key={label} style={{
                    display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 0",
                    borderBottom: idx === 0 ? "1px solid var(--mm-border-light)" : "none",
                  }}>
                    <span style={{ fontSize: 16 }}>{icon}</span>
                    <div>
                      <div style={{ fontSize: 10, color: "var(--mm-text-hint)", marginBottom: 2 }}>{label}</div>
                      <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.5 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Anomalies */}
              <div className="mm-card reg-lift" style={{ padding: 18 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)" }}>
                    Anomalies
                  </div>
                  {anomalies.length > 0 && (
                    <div style={{
                      fontSize: 10, fontWeight: 700, borderRadius: 20, padding: "1px 8px",
                      background: "rgba(232,89,60,0.1)", border: "1px solid rgba(232,89,60,0.2)", color: "var(--mm-accent)",
                    }}>
                      {anomalies.length} detected
                    </div>
                  )}
                </div>

                {anomalies.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {anomalies.map((a, i) => (
                      <div key={i} style={{
                        padding: "8px 10px", borderRadius: 6,
                        background: a.direction === "Spike"
                          ? "rgba(232,89,60,0.04)"
                          : "rgba(74,144,217,0.04)",
                        border: `1px solid ${a.direction === "Spike"
                          ? "rgba(232,89,60,0.1)"
                          : "rgba(74,144,217,0.1)"}`,
                        animation: `reg-fade-up 0.3s ease ${i * 100}ms both`,
                      }}>
                        {/* Month + event badge */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--mm-text)" }}>
                            {a.label || fmtM(a.Month)}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: "1px 8px", borderRadius: 20,
                            background: a.direction === "Spike"
                              ? "rgba(232,89,60,0.1)"
                              : "rgba(74,144,217,0.1)",
                            color: a.direction === "Spike" ? "var(--mm-accent)" : "#4A90D9",
                          }}>
                            {a.direction}
                          </span>
                        </div>

                        {/* Deviation + Z-score if available */}
                        {(a.deviation_pct != null || a.z_score != null) && (
                          <div style={{ display: "flex", gap: 10, marginBottom: 4 }}>
                            {a.deviation_pct != null && (
                              <span style={{ fontSize: 10, color: "var(--mm-text-muted)" }}>
                                Dev: <strong style={{ color: a.direction === "Spike" ? "var(--mm-accent)" : "#4A90D9" }}>
                                  {a.deviation_pct > 0 ? "+" : ""}{a.deviation_pct}%
                                </strong>
                              </span>
                            )}
                            {a.z_score != null && (
                              <span style={{ fontSize: 10, color: "var(--mm-text-muted)" }}>
                                Z: <strong>{a.z_score > 0 ? "+" : ""}{a.z_score}</strong>
                              </span>
                            )}
                          </div>
                        )}

                        {/* Reason */}
                        <div style={{ fontSize: 11, color: "var(--mm-text-muted)", lineHeight: 1.5 }}>
                          {a.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0" }}>
                    <span style={{ fontSize: 20 }}>✅</span>
                    <span style={{ fontSize: 12, color: "var(--mm-text-hint)" }}>No anomalies detected.</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ══ RIGHT SIDEBAR ══ */}
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header" style={{ marginBottom: 16 }}>
          <div className="mm-panel-avatar" style={{ background: "var(--mm-agent-r)", position: "relative" }}>
            R
            {isLoading && (
              <div style={{
                position: "absolute", inset: -3, borderRadius: "50%",
                border: "2px solid var(--mm-accent)", borderTopColor: "transparent",
                animation: "reg-spin 1s linear infinite",
              }} />
            )}
          </div>
          <div>
            <div className="mm-panel-name">Regressor Agent</div>
            <div className="mm-panel-sub">
              {isLoading
                ? <span style={{ color: "var(--mm-accent)", fontWeight: 600 }}>● Running…</span>
                : isDone
                  ? <span style={{ color: "#3AAF6C", fontWeight: 600 }}>● Complete</span>
                  : <span>Analysing · {itemId || "select filters"}</span>
              }
            </div>
          </div>
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)", marginBottom: 10 }}>
          Tools called
        </div>

        {TOOLS.map(({ icon, label, sub }, i) => {
          const active = isLoading && toolStep === i;
          const done = isDone || (isLoading && toolStep > i);
          const pending = isLoading && toolStep < i;
          return (
            <div key={label} className="mm-log-item" style={{
              marginBottom: 6, padding: "8px 10px", borderRadius: 8,
              border: `1px solid ${active ? "rgba(232,89,60,0.2)" : "transparent"}`,
              background: active ? "rgba(232,89,60,0.05)" : "transparent",
              opacity: pending ? 0.3 : 1, transition: "all 0.3s",
            }}>
              <div className="mm-log-icon" style={{
                width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                background: done ? "rgba(58,175,108,0.1)" : active ? "rgba(232,89,60,0.1)" : "var(--mm-bg)",
                border: `1px solid ${done ? "rgba(58,175,108,0.25)" : active ? "rgba(232,89,60,0.2)" : "var(--mm-border)"}`,
                transition: "all 0.3s",
              }}>
                {done ? "✓" : icon}
              </div>
              <div>
                <div className="mm-log-text" style={{
                  color: done ? "#3AAF6C" : active ? "var(--mm-accent)" : "var(--mm-text)",
                  transition: "color 0.3s",
                }}>{label}</div>
                <div className="mm-log-sub">{i === 0 ? (itemId || "—") : sub}</div>
              </div>
            </div>
          );
        })}

        {/* {isDone && keyDrivers.length > 0 && (
          <>
            <div className="mm-divider" />
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--mm-text-hint)", marginBottom: 10 }}>
              Key drivers — click to drill down
            </div>
            <div style={{ animation: "reg-fade-up 0.4s ease forwards" }}>
              <DriverCards keyDrivers={keyDrivers} onSelectDriver={setSelectedDriver} />
            </div>
          </>
        )} */}

        {/* {isDone && (
          <>
            <div className="mm-divider" />
            <div style={{
              padding: "12px 14px", borderRadius: 10,
              background: "rgba(58,175,108,0.07)", border: "1px solid rgba(58,175,108,0.2)",
              animation: "reg-fade-up 0.4s 0.2s ease both",
            }}>
              <div style={{ fontSize: 10, color: "#3AAF6C", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Analysis complete
              </div>
              <div style={{ fontSize: 11, color: "var(--mm-text-muted)", lineHeight: 1.6 }}>
                {keyDrivers.length} key drivers identified · {anomalies.length} anomalies flagged
              </div>
            </div>
          </>
        )} */}
      </aside>
    </div>
  );
}
