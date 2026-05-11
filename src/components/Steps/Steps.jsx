// ─── StatusQuo.jsx ────────────────────────────────────────────────────────────
// Rename/refactor your existing Dashboard.jsx into this file.
// For now this is a stub — replace with your full Dashboard content.

import { useOutletContext } from "react-router-dom";

export function StatusQuo() {
  const { filters } = useOutletContext();
  return (
    <div className="mm-page">
      <div className="mm-main">
        <div className="mm-label">The Problem</div>
        <h1 className="mm-headline">How demand forecasting works today</h1>
        <p className="mm-subheadline">
          A black-box ML model produces numbers in a spreadsheet. Planners override with gut feel.
          When forecasts miss, nobody can explain why. The feedback loop to fix the model takes months.
        </p>
        {/* ↓ Paste in your existing Dashboard.jsx JSX here */}
        <p style={{ color: "var(--mm-text-muted)", marginTop: 40 }}>
          [ Move your Dashboard.jsx content here ]
        </p>
      </div>
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header">
          <div className="mm-panel-avatar" style={{ background: "#6B6A65" }}>I</div>
          <div>
            <div className="mm-panel-name">Demand Planner's Reality</div>
            <div className="mm-panel-sub">Observations · 2025–2026</div>
          </div>
        </div>
        <div className="mm-stat-block">
          <div className="mm-stat-label">Model Accuracy</div>
          <div className="mm-stat-value">72%</div>
          {/* <div className="mm-stat-desc">MAPE over 18 months. Planner has applied 47 manual overrides this year — none tracked for accuracy.</div> */}
        </div>
        <div className="mm-divider" />
        <div className="mm-stat-block">
          <div className="mm-stat-label">Unexplained Misses</div>
          <div className="mm-stat-value">12</div>
          <div className="mm-stat-desc">Periods where actual deviated &gt;20% from forecast. No root cause documented.</div>
        </div>
        <div className="mm-divider" />
        <div className="mm-stat-block">
          <div className="mm-stat-label">Time to Fix</div>
          <div className="mm-stat-value">~3 <span style={{ fontSize: 16, fontWeight: 400 }}>mo</span></div>
          <div className="mm-stat-desc">Average lag between error detection and model retraining cycle.</div>
        </div>
      </aside>
    </div>
  );
}

// ─── Regressor.jsx ────────────────────────────────────────────────────────────
export function Regressor() {
  const { filters, agentStatus } = useOutletContext();
  return (
    <div className="mm-page">
      <div className="mm-main">
        <div className="mm-label">Agent 1 of 3 · Regressor</div>
        <h1 className="mm-headline">Why did demand spike 40% in Week 23?</h1>
        <p className="mm-subheadline">
          The Regressor agent pulls external signals — competitor pricing, weather, social trends —
          and produces a quantified, evidence-backed explanation for any demand deviation.
        </p>
        {/* ↓ Move your regressor tab content + DriverSalesChart here */}
        <p style={{ color: "var(--mm-text-muted)", marginTop: 40 }}>
          [ Move regressor tab content + charts here ]
        </p>
      </div>
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header">
          <div className="mm-panel-avatar" style={{ background: "var(--mm-agent-r)" }}>R</div>
          <div>
            <div className="mm-panel-name">Regressor Agent</div>
            <div className="mm-panel-sub">Analysing Week 23 · Haze Season</div>
          </div>
        </div>
        {[
          { icon: "📊", label: "Pull sales data",          sub: "query · AP-2000 · weeks 20–26 · 2025" },
          { icon: "🔍", label: "Scrape competitor pricing", sub: "PriceTrackr · ShopCompete AP-X500"      },
          { icon: "🌤", label: "Query weather API",         sub: "Singapore · KL · Jun 2025 · PSI"       },
          { icon: "📰", label: "Search news + social",      sub: "#hazeseason · 2.3M TikTok views"       },
        ].map(({ icon, label, sub }) => (
          <div key={label} className="mm-log-item">
            <div className="mm-log-icon">{icon}</div>
            <div>
              <div className="mm-log-text">{label}</div>
              <div className="mm-log-sub">{sub}</div>
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}

// ─── Diagnosis.jsx ────────────────────────────────────────────────────────────
export function Diagnosis() {
  return (
    <div className="mm-page">
      <div className="mm-main">
        <div className="mm-label">Agent 2 of 3 · Diagnosis</div>
        <h1 className="mm-headline">Where does the model systematically fail?</h1>
        <p className="mm-subheadline">
          Backtesting DeepAR against 18 months of actuals. The Diagnosis agent clusters errors by
          pattern and surfaces structural gaps — not just accuracy scores, but why the model is wrong and where.
        </p>
        {/* ↓ Move ForecastSummary + diagnosis cards here */}
        <p style={{ color: "var(--mm-text-muted)", marginTop: 40 }}>
          [ Move diagnosis tab content + ForecastSummary chart here ]
        </p>
      </div>
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header">
          <div className="mm-panel-avatar" style={{ background: "var(--mm-agent-d)" }}>D</div>
          <div>
            <div className="mm-panel-name">Diagnosis Agent</div>
            <div className="mm-panel-sub">Backtesting Complete · 3 Findings</div>
          </div>
        </div>
        <div className="mm-stat-block">
          <div className="mm-stat-label">Overall Accuracy</div>
          <div className="mm-stat-value">72%</div>
          <div className="mm-stat-desc">MAPE across 18-month backtest window</div>
        </div>
        <div className="mm-divider" />
        <div className="mm-stat-block">
          <div className="mm-stat-label">Worst Period</div>
          <div className="mm-stat-value">58%</div>
          <div className="mm-stat-desc">Promotional weeks — model misses new Q2 2025+ calendar</div>
        </div>
      </aside>
    </div>
  );
}

// ─── Adjustment.jsx ───────────────────────────────────────────────────────────
export function Adjustment() {
  return (
    <div className="mm-page">
      <div className="mm-main">
        <div className="mm-label">Agent 3 of 3 · Adjustment</div>
        <h1 className="mm-headline">Watch the model fix itself</h1>
        <p className="mm-subheadline">
          The Adjustment agent reads the diagnostic findings and external factors, constructs a
          fine-tuning plan, and updates the model — not a spreadsheet override, an actual correction.
        </p>
        {/* ↓ Move ForecastAdjusted + adjustment cards here */}
        <p style={{ color: "var(--mm-text-muted)", marginTop: 40 }}>
          [ Move adjustment tab content + ForecastAdjusted here ]
        </p>
      </div>
      <aside className="mm-sidebar-right">
        <div className="mm-panel-header">
          <div className="mm-panel-avatar" style={{ background: "var(--mm-agent-a)" }}>A</div>
          <div>
            <div className="mm-panel-name">Adjustment Agent</div>
            <div className="mm-panel-sub">Fine-tune Complete · +17 pts Accuracy</div>
          </div>
        </div>
        <div className="mm-stat-block">
          <div className="mm-stat-label">Overall Accuracy</div>
          <div className="mm-stat-value" style={{ color: "var(--mm-accent)" }}>89%</div>
          <div className="mm-stat-desc" style={{ color: "#4CAF50" }}>+17 pts</div>
        </div>
        <div className="mm-divider" />
        <div className="mm-stat-block">
          <div className="mm-stat-label">Promo Period Accuracy</div>
          <div className="mm-stat-value">84%</div>
          <div className="mm-stat-desc" style={{ color: "#4CAF50" }}>+26 pts</div>
        </div>
      </aside>
    </div>
  );
}

// ─── Summary.jsx ──────────────────────────────────────────────────────────────
export function Summary() {
  const kpis = [
    { value: "+17pts", label: "Overall forecast accuracy improvement" },
    { value: "3",      label: "External factors now incorporated"      },
    { value: "3",      label: "Structural model fixes applied"         },
    { value: "<5min",  label: "End-to-end loop time"                  },
  ];

  return (
    <div className="mm-main" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div className="mm-label">The Full Loop</div>
      <h1 className="mm-headline">Forecasts that explain, diagnose, and correct themselves</h1>
      <p className="mm-subheadline">
        Three specialised agents working as a continuous loop. What used to take a team of analysts
        months now happens automatically in minutes — and the model gets better every cycle.
      </p>

      {/* 3-agent flow */}
      <div style={{ display: "flex", gap: 16, marginBottom: 32 }}>
        {[
          { num: "01", name: "Regressor",  desc: "Explains past demand variation with evidence from external signals" },
          { num: "02", name: "Diagnosis",  desc: "Runs continuous backtesting, identifies where the model fails and why" },
          { num: "03", name: "Adjustment", desc: "Fine-tunes the model with new data and features, verifies improvement" },
        ].map(({ num, name, desc }, i) => (
          <div key={num} style={{ flex: 1, display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div className="mm-card" style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--mm-text)", marginBottom: 6 }}>{num}</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{name}</div>
              <div style={{ fontSize: 11, color: "var(--mm-text-muted)", lineHeight: 1.5 }}>{desc}</div>
            </div>
            {i < 2 && <div style={{ fontSize: 18, color: "var(--mm-border)", alignSelf: "center", marginTop: 0 }}>→</div>}
          </div>
        ))}
      </div>

      {/* KPI tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 32 }}>
        {kpis.map(({ value, label }) => (
          <div key={label} className="mm-card" style={{ background: "var(--mm-accent-soft)", borderColor: "transparent" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--mm-accent)" }}>{value}</div>
            <div style={{ fontSize: 11, color: "var(--mm-text-muted)", marginTop: 4, lineHeight: 1.4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Comparison table */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: "1px solid var(--mm-border)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "10px 16px", background: "var(--mm-bg)", borderBottom: "1px solid var(--mm-border)", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--mm-text-muted)" }}>Traditional Forecasting</div>
        <div style={{ padding: "10px 16px", background: "var(--mm-text)", borderBottom: "1px solid var(--mm-border)", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(255,255,255,0.6)" }}>Agentic Forecasting</div>
        {[
          ["Black-box model output — no explanation of what drives the forecast", "Every forecast comes with evidence-backed factor analysis"],
          ["Manual spreadsheet overrides — subjective, never retired",            "Model self-corrects through structured, traceable fine-tuning"],
          ["Quarterly post-mortem — if it happens at all",                        "Continuous backtesting surfaces errors as they emerge"],
          ["Gut-feel adjustments from planner intuition",                         "Adjustments grounded in competitor data, weather, social signals"],
          ["Months from error detection to model fix",                            "Minutes from diagnosis to fine-tuned model with verified improvement"],
        ].map(([trad, agent], i) => (
          <>
            <div key={"t"+i} style={{ padding: "12px 16px", borderBottom: i < 4 ? "1px solid var(--mm-border)" : "none", fontSize: 12, color: "var(--mm-text-muted)", lineHeight: 1.5 }}>{trad}</div>
            <div key={"a"+i} style={{ padding: "12px 16px", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.07)" : "none", fontSize: 12, color: "rgba(255,255,255,0.8)", background: "var(--mm-text)", lineHeight: 1.5 }}>{agent}</div>
          </>
        ))}
      </div>
    </div>
  );
}

// Default exports for each route
export default StatusQuo;
