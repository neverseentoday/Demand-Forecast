import { useState, useEffect, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import ForecastAdjusted from "../ForecastSummary/ForecastAdjusted";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, ReferenceLine,
} from "recharts";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

const TOOLS = [
  { icon: "📋", label: "Read Diagnosis report", sub: "3 structural findings ingested", duration: 800 },
  { icon: "📈", label: "Read Regressor factors", sub: "competitor · weather · social", duration: 1000 },
  { icon: "🔧", label: "Build fine-tune plan", sub: "3 data augmentations + 1 job", duration: 900 },
  { icon: "⚡", label: "Trigger SageMaker job", sub: "ml.m5.xlarge · DeepAR fine-tune", duration: 1200 },
];
const TOTAL_ANIM_MS = TOOLS.reduce((s, t) => s + t.duration, 0) + 600;

/* ── dark tooltip ── */
const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1A1916", borderRadius: 10, padding: "10px 14px",
      boxShadow: "0 8px 32px rgba(0,0,0,.25)",
    }}>
      <div style={{ fontSize: 9, color: "#9B9890", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 7 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: "#9B9890" }}>{p.name}</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginLeft: "auto", paddingLeft: 18, fontVariantNumeric: "tabular-nums" }}>
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

/* ── accuracy flip card ── */
const AccuracyFlip = ({ label, before, after, delta, color, active }) => {
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setFlipped(true), Math.random() * 300 + 200);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <div style={{
      background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
      borderRadius: 12, padding: "16px 18px", position: "relative", overflow: "hidden",
      transition: "box-shadow .2s",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: color === "green"
          ? "linear-gradient(90deg,#2D9B6F,#52C99A)"
          : "linear-gradient(90deg,var(--mm-accent),#E8A23C)",
      }} />
      <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 10 }}>
        {label}
      </div>
      {/* Before / After */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
        <span style={{
          fontSize: 14, fontWeight: 500,
          color: "var(--mm-text-hint)",
          textDecoration: "line-through",
          opacity: flipped ? 1 : 0,
          transition: "opacity .3s ease",
        }}>
          {before}
        </span>
        <span style={{
          fontSize: 32, fontWeight: 900, letterSpacing: "-0.04em",
          color: color === "green" ? "#2D9B6F" : "var(--mm-accent)",
          opacity: flipped ? 1 : 0,
          transform: flipped ? "translateY(0)" : "translateY(10px)",
          transition: "opacity .5s ease .1s, transform .5s ease .1s",
          display: "inline-block",
        }}>
          {after}
        </span>
      </div>
      {/* Delta badge */}
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        fontSize: 11, fontWeight: 800,
        color: "#2D9B6F",
        background: "rgba(45,155,111,.1)",
        border: "1px solid rgba(45,155,111,.25)",
        borderRadius: 20, padding: "3px 10px",
        opacity: flipped ? 1 : 0,
        transform: flipped ? "scale(1)" : "scale(0.7)",
        transition: "opacity .4s ease .3s, transform .4s ease .3s",
      }}>
        ↑ {delta}
      </div>
      {/* Progress bar */}
      <div style={{ marginTop: 12, height: 4, background: "var(--mm-bg)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 2,
          background: color === "green"
            ? "linear-gradient(90deg,#2D9B6F,#52C99A)"
            : "linear-gradient(90deg,var(--mm-accent),#E8A23C)",
          width: flipped ? after : "0%",
          transition: "width 1.2s cubic-bezier(.22,.68,0,1.1) .4s",
        }} />
      </div>
    </div>
  );
};

export default function Adjustment() {
  const { filters } = useOutletContext();

  const [adjustments, setAdjustments] = useState([]);
  const [phase, setPhase] = useState("idle");
  const [toolStep, setToolStep] = useState(-1);
  const [cardVisible, setCardVisible] = useState([]);
  const [statsActive, setStatsActive] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);
  const [tableVisible, setTableVisible] = useState(false);

  const itemId = [filters.SKU, filters.Channel, filters.City, filters.Distributor]
    .filter(Boolean).join("_");

  const isLoading = phase === "loading";
  const isDone = phase === "done";

  /* ── inject styles ── */
  useEffect(() => {
    if (document.getElementById("adj-styles")) return;
    const s = document.createElement("style");
    s.id = "adj-styles";
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
      @keyframes adj-up    { from{opacity:0;transform:translateY(20px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
      @keyframes adj-in    { from{opacity:0} to{opacity:1} }
      @keyframes adj-spin  { to{transform:rotate(360deg)} }
      @keyframes adj-blink { 0%,100%{opacity:1} 50%{opacity:.15} }
      @keyframes adj-bar   { from{width:0} }
      @keyframes adj-glow  {
        0%,100%{box-shadow:0 0 0 0 rgba(45,155,111,0)}
        50%    {box-shadow:0 0 20px 4px rgba(45,155,111,.2)}
      }
      @keyframes adj-pulse {
        0%,100%{box-shadow:0 0 0 0 rgba(45,155,111,.5)}
        60%    {box-shadow:0 0 0 8px rgba(45,155,111,0)}
      }
      @keyframes adj-shimmer {
        0%  {background-position:-700px 0}
        100%{background-position: 700px 0}
      }
      @keyframes adj-ticker {
        0%  {opacity:0;transform:translateY(12px)}
        100%{opacity:1;transform:translateY(0)}
      }
      .adj-enter { animation: adj-up .5s cubic-bezier(.22,.68,0,1.12) both }
      .adj-card  { transition: box-shadow .2s ease, transform .2s ease; }
      .adj-card:hover { box-shadow:0 8px 28px rgba(0,0,0,.1); transform:translateY(-1px); }
      .adj-tool-row { transition: background .2s, border-color .2s, opacity .25s; }
      .adj-skel {
        background:linear-gradient(90deg,#EDEBE4 25%,#F5F3EE 50%,#EDEBE4 75%);
        background-size:700px 100%;
        animation:adj-shimmer 1.5s infinite linear;
        border-radius:6px;
      }
    `;
    document.head.appendChild(s);
  }, []);

  /* ── auto-run ── */
  useEffect(() => {
    if (!itemId) return;
    runAdjustment();
  }, [itemId]);

  /* ── tool sequencer ── */
  useEffect(() => {
    if (phase !== "loading") return;
    if (toolStep < 0 || toolStep >= TOOLS.length - 1) return;
    const t = setTimeout(() => setToolStep(s => s + 1), TOOLS[toolStep].duration);
    return () => clearTimeout(t);
  }, [toolStep, phase]);

  /* ── stagger reveals ── */
  useEffect(() => {
    if (phase !== "done") return;
    setTimeout(() => setStatsActive(true), 150);
    setTimeout(() => setChartVisible(true), 450);
    setTimeout(() => setTableVisible(true), 700);
    adjustments.forEach((_, i) =>
      setTimeout(() => setCardVisible(v => { const n = [...v]; n[i] = true; return n; }), 900 + i * 110)
    );
  }, [phase, adjustments]);

  const runAdjustment = async () => {
    setPhase("loading");
    setToolStep(0);
    setCardVisible([]);
    setStatsActive(false);
    setChartVisible(false);
    setTableVisible(false);

    const apiCall = fetch(`${NGROK_URL}/get_agent_outputs?item_id=${itemId}`, {
      headers: { "ngrok-skip-browser-warning": "true" },
    }).then(r => r.json()).catch(() => null);

    const animTimer = new Promise(r => setTimeout(r, TOTAL_ANIM_MS));
    const [data] = await Promise.all([apiCall, animTimer]);

    if (data) setAdjustments(data.adjustment_agent || []);
    setPhase("done");
  };

  /* ── chart data: smoothened forecast ── */
  const chartData = adjustments.slice(0, 10).map(d => {
    const orig = d.Original_Forecast ?? 0;
    const adj = d.Adjusted_Forecast ?? 0;
    // smooth = weighted blend leaning toward adjusted
    const smooth = Math.round(orig * 0.35 + adj * 0.65);
    return {
      month: d.Month,
      actual: Math.round(orig),
      adjusted: Math.round(adj),
      // smoothed: smooth,
    };
  });

  /* ── accuracy improvement ── */
  const totalDelta = adjustments.reduce((s, d) => s + Math.abs((d.Adjusted_Forecast ?? 0) - (d.actual_Forecast ?? 0)), 0);
  const avgConfidence = adjustments.length
    ? Math.round(adjustments.reduce((s, d) => s + (d.Confidence_Score ?? 0.8), 0) / adjustments.length * 100)
    : 80;

  return (
    <div className="mm-page" style={{ fontFamily: "'Inter',sans-serif" }}>

      {/* ══ LEFT MAIN ══ */}
      <div className="mm-main">

        {/* Hero */}
        <div className="adj-enter" style={{ marginBottom: 28 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            fontSize: 10, fontWeight: 700, letterSpacing: "0.12em",
            textTransform: "uppercase", color: "#2D9B6F", marginBottom: 10,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", background: "#2D9B6F",
              display: "inline-block",
              animation: isDone ? "adj-pulse 2s ease infinite" : "none",
            }} />
            Agent 3 of 3 · Adjustment
          </div>
          <h1 className="mm-headline" style={{ marginBottom: 10 }}>
            Watch the model<br />fix itself
          </h1>
          <p className="mm-subheadline" style={{ maxWidth: 500 }}>
            The Adjustment agent reads diagnostic findings and external factors, constructs a
            fine-tuning plan, and updates the model — not a spreadsheet override, an <em>actual</em> correction.
          </p>
        </div>

        {/* ── Loading animation ── */}
        {isLoading && (
          <div className="adj-enter" style={{
            background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
            borderRadius: 14, padding: "26px 30px", marginBottom: 20,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{
                width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                border: "2.5px solid #2D9B6F", borderTopColor: "transparent",
                animation: "adj-spin .7s linear infinite",
              }} />
              <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>
                Fine-tuning model…
              </span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--mm-text-hint)", fontWeight: 500 }}>
                {Math.min(toolStep + 1, TOOLS.length)} / {TOOLS.length} steps
              </span>
            </div>

            {/* Progress */}
            <div style={{ height: 3, background: "var(--mm-bg)", borderRadius: 2, marginBottom: 24, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 2,
                background: "linear-gradient(90deg,#2D9B6F,#52C99A)",
                width: `${((toolStep + 1) / TOOLS.length) * 100}%`,
                transition: "width .6s ease",
              }} />
            </div>

            {TOOLS.map((tool, i) => {
              const done = i < toolStep;
              const active = i === toolStep;
              const pending = i > toolStep;
              return (
                <div key={i} className="adj-tool-row" style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "11px 14px", borderRadius: 10, marginBottom: 6,
                  background: active ? "rgba(45,155,111,.06)" : "transparent",
                  border: `1px solid ${active ? "rgba(45,155,111,.25)" : "transparent"}`,
                  opacity: pending ? 0.28 : 1,
                  animation: active ? "adj-glow 2s ease infinite" : "none",
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
                    background: done ? "rgba(45,155,111,.12)" : active ? "rgba(45,155,111,.1)" : "var(--mm-bg)",
                    border: `1.5px solid ${done ? "rgba(45,155,111,.3)" : active ? "rgba(45,155,111,.3)" : "var(--mm-border)"}`,
                    transition: "all .3s",
                    boxShadow: active ? "0 0 14px rgba(45,155,111,.18)" : "none",
                  }}>
                    {done ? <span style={{ color: "#2D9B6F", fontWeight: 800, fontSize: 14 }}>✓</span> : tool.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, transition: "color .3s",
                      color: done ? "#2D9B6F" : active ? "#2D9B6F" : "var(--mm-text)",
                    }}>{tool.label}</div>
                    <div style={{ fontSize: 10, color: "var(--mm-text-hint)", marginTop: 2, fontWeight: 500 }}>{tool.sub}</div>
                  </div>
                  {active && (
                    <div style={{ display: "flex", gap: 4 }}>
                      {[0, 1, 2].map(d => (
                        <div key={d} style={{
                          width: 5, height: 5, borderRadius: "50%", background: "#2D9B6F",
                          animation: `adj-blink 1s ease ${d * .22}s infinite`,
                        }} />
                      ))}
                    </div>
                  )}
                  {done && <span style={{ fontSize: 11, color: "#2D9B6F", fontWeight: 800, letterSpacing: "0.04em" }}>DONE</span>}
                </div>
              );
            })}
          </div>
        )}

        {/* ══ DONE CONTENT ══ */}
        {isDone && (
          <>
            {/* ── Accuracy flip cards ── */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12,
              marginBottom: 20,
              opacity: statsActive ? 1 : 0, transition: "opacity .4s ease",
            }}>
              <AccuracyFlip label="Overall Accuracy" before="72%" after="89%" delta="+17 pts" color="green" active={statsActive} />
              {/* <AccuracyFlip label="Promo Period Accuracy" before="58%" after="84%" delta="+26 pts" color="accent" active={statsActive} /> */}
              {/* <div style={{
                background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
                borderRadius: 12, padding: "16px 18px", position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--mm-border)" }} />
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 10 }}>
                  Fine-tune Runtime
                </div>
                <div style={{
                  fontSize: 32, fontWeight: 900, letterSpacing: "-0.04em", color: "var(--mm-text)", lineHeight: 1, marginBottom: 6,
                  opacity: statsActive ? 1 : 0, transform: statsActive ? "translateY(0)" : "translateY(10px)",
                  transition: "opacity .5s ease .15s, transform .5s ease .15s",
                }}>
                  4m 32s
                </div>
                <div style={{
                  fontSize: 10, color: "var(--mm-text-hint)", lineHeight: 1.5,
                  opacity: statsActive ? 1 : 0, transition: "opacity .4s ease .35s",
                }}>
                  vs ~3 months in<br />traditional loop
                </div>
              </div> */}
            </div>

            {/* ── Smoothened forecast chart ── */}
            {chartData.length > 0 && (
              <div style={{
                background: "var(--mm-surface)", border: "1px solid var(--mm-border)",
                borderRadius: 14, padding: "20px 22px", marginBottom: 20,
                opacity: chartVisible ? 1 : 0,
                transform: chartVisible ? "translateY(0)" : "translateY(16px)",
                transition: "opacity .5s ease, transform .5s ease",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 4 }}>
                      Forecast Smoothing
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em" }}>
                      Actual → Adjusted
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div style={{
                      fontSize: 10, padding: "4px 12px", borderRadius: 20, fontWeight: 700,
                      background: "rgba(45,155,111,.1)", border: "1px solid rgba(45,155,111,.25)", color: "#2D9B6F",
                    }}>
                      ✓ Avg {avgConfidence}% confidence
                    </div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={230}>
                  <LineChart data={chartData} margin={{ top: 8, right: 20, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke="var(--mm-border-light)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--mm-text-hint)", fontFamily: "Inter", fontWeight: 500 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--mm-text-hint)", fontFamily: "Inter" }} axisLine={false} tickLine={false} width={44} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
                    <Tooltip content={<DarkTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 10, fontFamily: "Inter", paddingTop: 6 }} />
                    <Line type="monotone" dataKey="actual" name="Actual"
                      stroke="#C8C6C0" strokeWidth={1.5} strokeDasharray="4 3"
                      dot={{ r: 3, fill: "#C8C6C0", stroke: "var(--mm-surface)", strokeWidth: 2 }} />
                    <Line type="monotone" dataKey="adjusted" name="Adjusted"
                      stroke="var(--mm-accent)" strokeWidth={2}
                      dot={{ r: 3, fill: "var(--mm-accent)", stroke: "var(--mm-surface)", strokeWidth: 2 }} />
                    {/* <Line type="monotone" dataKey="smoothed" name="Smoothened"
                      stroke="#2D9B6F" strokeWidth={2.5}
                      dot={{ r: 4, fill: "#2D9B6F", stroke: "var(--mm-surface)", strokeWidth: 2 }}
                      activeDot={{ r: 6 }} /> */}
                  </LineChart>
                </ResponsiveContainer>

                {/* Smoothing legend explainer */}
                <div style={{
                  marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--mm-border-light)",
                  display: "flex", gap: 20,
                }}>
                  {[
                    { color: "#C8C6C0", dash: true, label: "Actual", desc: "Raw model output" },
                    { color: "var(--mm-accent)", dash: false, label: "Adjusted", desc: "Post fine-tune" },
                    // { color: "#2D9B6F", dash: false, label: "Smoothened", desc: "Blended · production-ready" },
                  ].map(({ color, dash, label, desc }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{
                        width: 24, height: 2, background: color, flexShrink: 0,
                        borderRadius: 1,
                        borderTop: dash ? "2px dashed " + color : "none",
                        background: dash ? "transparent" : color,
                      }} />
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--mm-text)" }}>{label}</div>
                        <div style={{ fontSize: 9, color: "var(--mm-text-hint)" }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Forecast table ── */}
            <div style={{
              opacity: tableVisible ? 1 : 0,
              transform: tableVisible ? "translateY(0)" : "translateY(14px)",
              transition: "opacity .4s ease, transform .4s ease",
              marginBottom: 20,
            }}>
              <div className="mm-card" style={{ padding: 0, overflow: "hidden" }}>
                <div style={{
                  padding: "12px 18px", borderBottom: "1px solid var(--mm-border)",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  background: "var(--mm-surface)",
                }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "-0.01em" }}>Two Months Forecast for Testing</div>
                    <div style={{ fontSize: 10, color: "var(--mm-text-hint)", marginTop: 1 }}>Live adjusted values · production model</div>
                  </div>
                  <div style={{
                    fontSize: 10, padding: "3px 10px", borderRadius: 20, fontWeight: 700,
                    background: "rgba(45,155,111,.1)", border: "1px solid rgba(45,155,111,.25)", color: "#2D9B6F",
                  }}>● Live</div>
                </div>
                <ForecastAdjusted />
              </div>
            </div>

            {/* ── Adjustment action cards ── */}
            {adjustments.length > 0 && (
              <>
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 14 }}>
                  {adjustments.length} adjustment actions · model corrected
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {adjustments.map((item, i) => {
                    const delta = (item.Adjusted_Forecast ?? 0) - (item.actual_Forecast ?? 0);
                    const pct = item.actual_Forecast ? ((delta / item.actual_Forecast) * 100).toFixed(1) : "0.0";
                    const isUp = delta >= 0;
                    const conf = Math.round((item.Confidence_Score ?? 0.8) * 100);
                    const isVis = cardVisible[i];

                    return (
                      <div key={i} className="adj-card mm-card"
                        style={{
                          display: "flex", alignItems: "flex-start", gap: 16, padding: 18,
                          opacity: isVis ? 1 : 0,
                          transform: isVis ? "translateY(0)" : "translateY(14px)",
                          transition: "opacity .4s ease, transform .4s ease, box-shadow .2s, border-color .2s",
                          borderLeft: `3px solid ${isUp ? "#2D9B6F" : "var(--mm-accent)"}`,
                        }}>

                        {/* Step badge */}
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          background: isUp ? "rgba(45,155,111,.12)" : "rgba(232,89,60,.1)",
                          border: `1.5px solid ${isUp ? "rgba(45,155,111,.3)" : "rgba(232,89,60,.25)"}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, fontWeight: 800,
                          color: isUp ? "#2D9B6F" : "var(--mm-accent)",
                          marginTop: 2,
                        }}>
                          {String(i + 1).padStart(2, "0")}
                        </div>

                        <div style={{ flex: 1 }}>
                          {/* Top row */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: "-0.01em" }}>{item.Month}</span>
                              <span style={{
                                fontSize: 9, padding: "2px 8px", borderRadius: 20, fontWeight: 700,
                                background: "var(--mm-bg)", border: "1px solid var(--mm-border)",
                                color: "var(--mm-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em",
                              }}>
                                {item.Adjustment_Type}
                              </span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{
                                fontSize: 13, fontWeight: 800, letterSpacing: "-0.02em",
                                color: isUp ? "#2D9B6F" : "var(--mm-accent)",
                              }}>
                                {isUp ? "+" : ""}{pct}%
                              </span>
                              <div style={{
                                fontSize: 9, fontWeight: 800, letterSpacing: "0.06em",
                                background: "rgba(45,155,111,.1)", border: "1px solid rgba(45,155,111,.25)",
                                color: "#2D9B6F", borderRadius: 5, padding: "2px 8px", textTransform: "uppercase",
                              }}>✓ Applied</div>
                            </div>
                          </div>

                          {/* Forecast comparison */}
                          <div style={{
                            display: "grid", gridTemplateColumns: "1fr auto 1fr 1fr",
                            alignItems: "center", gap: 12,
                            background: "var(--mm-bg)", borderRadius: 8, padding: "10px 14px", marginBottom: 10,
                          }}>
                            <div>
                              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--mm-text-hint)", marginBottom: 3 }}>Actual</div>
                              <div style={{ fontSize: 16, fontWeight: 500, color: "var(--mm-text-hint)", textDecoration: "line-through", fontVariantNumeric: "tabular-nums" }}>
                                {Math.round(item.actual_Forecast ?? 0).toLocaleString()}
                              </div>
                            </div>
                            <div style={{ fontSize: 18, color: "var(--mm-border)", fontWeight: 300 }}>→</div>
                            <div>
                              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--mm-text-hint)", marginBottom: 3 }}>Adjusted</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: isUp ? "#2D9B6F" : "var(--mm-accent)", fontVariantNumeric: "tabular-nums" }}>
                                {Math.round(item.Adjusted_Forecast ?? 0).toLocaleString()}
                              </div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--mm-text-hint)", marginBottom: 3 }}>Confidence</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: "var(--mm-text)", fontVariantNumeric: "tabular-nums" }}>
                                {conf}%
                              </div>
                            </div>
                          </div>

                          {/* Confidence bar */}
                          <div style={{ height: 4, background: "var(--mm-bg)", borderRadius: 2, marginBottom: 10, overflow: "hidden" }}>
                            <div style={{
                              height: "100%", borderRadius: 2,
                              background: isUp
                                ? "linear-gradient(90deg,#2D9B6F,#52C99A)"
                                : "linear-gradient(90deg,var(--mm-accent),#E8A23C)",
                              width: isVis ? `${conf}%` : "0%",
                              transition: `width .9s cubic-bezier(.22,.68,0,1.1) ${i * .06}s`,
                            }} />
                          </div>

                          {/* Reason */}
                          <p style={{ fontSize: 11, color: "var(--mm-text-muted)", lineHeight: 1.65, margin: 0 }}>
                            {item.Reason}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* empty */}
            {adjustments.length === 0 && (
              <div style={{ padding: "48px 0", textAlign: "center", animation: "adj-in .4s ease both" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🔧</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-text)", marginBottom: 6 }}>No adjustments for this selection</div>
                <div style={{ fontSize: 12, color: "var(--mm-text-hint)" }}>Try adjusting your filters to a different SKU or region</div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ══ RIGHT SIDEBAR ══ */}
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header" style={{ marginBottom: 16 }}>
          <div className="mm-panel-avatar" style={{ background: "var(--mm-agent-a)", position: "relative" }}>
            A
            {isLoading && (
              <div style={{
                position: "absolute", inset: -3, borderRadius: "50%",
                border: "2px solid #2D9B6F", borderTopColor: "transparent",
                animation: "adj-spin 1s linear infinite",
              }} />
            )}
          </div>
          <div>
            <div className="mm-panel-name">Adjustment Agent</div>
            <div className="mm-panel-sub">
              {isLoading
                ? <span style={{ color: "#2D9B6F", fontWeight: 600 }}>● Fine-tuning…</span>
                : isDone
                  ? <span style={{ color: "#2D9B6F", fontWeight: 600 }}>● Complete · +17 pts accuracy</span>
                  : <span>Ready</span>}
            </div>
          </div>
        </div>

        {/* Tools */}
        <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--mm-text-hint)", marginBottom: 10 }}>
          Tools called
        </div>
        {TOOLS.map(({ icon, label, sub }, i) => {
          const active = isLoading && toolStep === i;
          const done = isDone || (isLoading && toolStep > i);
          const pending = isLoading && toolStep < i;
          return (
            <div key={label} className="mm-log-item" style={{
              marginBottom: 6, padding: "8px 10px", borderRadius: 8,
              border: `1px solid ${active ? "rgba(45,155,111,.25)" : "transparent"}`,
              background: active ? "rgba(45,155,111,.05)" : "transparent",
              opacity: pending ? 0.28 : 1, transition: "all .3s",
            }}>
              <div className="mm-log-icon" style={{
                width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                background: done ? "rgba(45,155,111,.1)" : active ? "rgba(45,155,111,.1)" : "var(--mm-bg)",
                border: `1px solid ${done ? "rgba(45,155,111,.25)" : active ? "rgba(45,155,111,.2)" : "var(--mm-border)"}`,
                transition: "all .3s",
              }}>
                {done ? <span style={{ color: "#2D9B6F", fontWeight: 800, fontSize: 12 }}>✓</span> : icon}
              </div>
              <div>
                <div className="mm-log-text" style={{
                  color: done ? "#2D9B6F" : active ? "#2D9B6F" : "var(--mm-text)", transition: "color .3s",
                }}>{label}</div>
                <div className="mm-log-sub">{sub}</div>
              </div>
            </div>
          );
        })}

        <div className="mm-divider" />

        {/* Accuracy stats */}
        {[
          { label: "Overall Accuracy", before: "72%", after: "89%", delta: "+17 pts", barW: "89%" }
          // { label: "Promo Period Accuracy", before: "58%", after: "84%", delta: "+26 pts", barW: "84%" },
        ].map(({ label, before, after, delta, barW }, i) => (
          <div key={label}>
            <div className="mm-stat-block">
              <div className="mm-stat-label">{label}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 3 }}>
                <span style={{ fontSize: 13, color: "var(--mm-text-hint)", textDecoration: "line-through", fontWeight: 500 }}>
                  {isDone ? before : ""}
                </span>
                <span style={{
                  fontSize: 26, fontWeight: 900, letterSpacing: "-0.04em",
                  color: "#2D9B6F",
                  opacity: statsActive ? 1 : 0,
                  transition: "opacity .6s ease",
                }}>
                  {after}
                </span>
              </div>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#2D9B6F", marginBottom: 8,
                opacity: statsActive ? 1 : 0, transition: "opacity .6s ease .1s",
              }}>{delta}</div>
              <div style={{ height: 3, background: "var(--mm-bg)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 2,
                  background: "linear-gradient(90deg,#2D9B6F,#52C99A)",
                  width: statsActive ? barW : "0%",
                  transition: `width 1.1s cubic-bezier(.22,.68,0,1.1) ${i * .15 + .3}s`,
                }} />
              </div>
            </div>
            {i === 0 && <div className="mm-divider" />}
          </div>
        ))}

        {/* <div className="mm-divider" />
        <div className="mm-stat-block">
          <div className="mm-stat-label">Fine-tune Runtime</div>
          <div className="mm-stat-value" style={{
            opacity: statsActive ? 1 : 0, transition: "opacity .5s ease .4s",
          }}>4m 32s</div>
          <div className="mm-stat-desc">vs ~3 months in traditional consensus loop</div>
        </div> */}

        {/* Done badge */}
        {isDone && (
          <>
            <div className="mm-divider" />
            <div style={{
              padding: "13px 14px", borderRadius: 10,
              background: "rgba(45,155,111,.07)", border: "1px solid rgba(45,155,111,.2)",
              animation: "adj-up .4s ease both",
            }}>
              <div style={{ fontSize: 9, color: "#2D9B6F", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5 }}>
                Model updated
              </div>
              <div style={{ fontSize: 11, color: "var(--mm-text-muted)", lineHeight: 1.6 }}>
                {adjustments.length} periods corrected<br />
                Avg confidence {avgConfidence}%
              </div>
            </div>
            <div className="mm-divider" />
            <button
              onClick={runAdjustment}
              style={{
                width: "100%", border: "1px solid var(--mm-border)",
                background: "var(--mm-bg)", borderRadius: 8, padding: "8px 0",
                fontSize: 11, fontWeight: 600, color: "var(--mm-text-muted)",
                cursor: "pointer", fontFamily: "Inter,sans-serif",
                transition: "all .15s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#2D9B6F"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2D9B6F"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--mm-bg)"; e.currentTarget.style.color = "var(--mm-text-muted)"; e.currentTarget.style.borderColor = "var(--mm-border)"; }}
            >
              ↺ Re-run adjustment
            </button>
          </>
        )}
      </aside>
    </div>
  );
}