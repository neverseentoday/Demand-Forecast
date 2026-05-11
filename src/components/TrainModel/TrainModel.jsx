import React, { useEffect, useState, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import DiagnosisTabs from "../DiagnosisTabs/DiagnosisTabs";
import DriverSalesChart from "../Charts/DriverSalesChart";
import ForecastSummary from "../ForecastSummary/ForecastSummary";
import ForecastAdjusted from "../ForecastSummary/ForecastAdjusted";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

/* ─────────────────────────────────────────
   INJECT STYLES — also overrides DiagnosisTabs
───────────────────────────────────────────*/
function injectStyles() {
  if (document.getElementById("tm2-styles")) return;
  const s = document.createElement("style");
  s.id = "tm2-styles";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

    /* ── Keyframes ── */
    @keyframes tm2-up    { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes tm2-in    { from{opacity:0} to{opacity:1} }
    @keyframes tm2-spin  { to{transform:rotate(360deg)} }
    @keyframes tm2-dot   { 0%,100%{opacity:.2;transform:translateY(0)} 50%{opacity:1;transform:translateY(-3px)} }
    @keyframes tm2-bar   { 0%{width:0%} 30%{width:45%} 65%{width:72%} 88%{width:88%} 100%{width:100%} }
    @keyframes tm2-glow  { 0%,100%{box-shadow:0 0 0 0 rgba(232,89,60,.4)} 60%{box-shadow:0 0 0 10px rgba(232,89,60,0)} }
    @keyframes tm2-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
    @keyframes tm2-success{ 0%{transform:scale(0) rotate(-30deg);opacity:0} 60%{transform:scale(1.1) rotate(5deg)} 100%{transform:scale(1) rotate(0);opacity:1} }
    @keyframes tm2-step-in { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
    @keyframes tm2-particle {
      0%   { transform:translateY(0) translateX(0) scale(1); opacity:1; }
      100% { transform:translateY(-40px) translateX(var(--tx)) scale(0); opacity:0; }
    }

    /* ── CRITICAL: Override DiagnosisTabs internal styling ── */
    .tm2-diag-wrapper .tabs-container {
      background: transparent !important;
      border: none !important;
      border-radius: 0 !important;
      padding: 0 !important;
      font-family: 'Inter', sans-serif !important;
    }
    .tm2-diag-wrapper .tabs-header {
      display: none !important;
    }
    .tm2-diag-wrapper .tabs-content {
      background: transparent !important;
      border: none !important;
      padding: 14px 0 0 !important;
    }
    .tm2-diag-wrapper .fetch-btn {
      background: var(--mm-text) !important;
      color: #fff !important;
      border: none !important;
      border-radius: 8px !important;
      padding: 10px 22px !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      font-family: 'Inter', sans-serif !important;
      cursor: pointer !important;
      transition: all .15s ease !important;
    }
    .tm2-diag-wrapper .fetch-btn:hover {
      background: var(--mm-accent) !important;
      transform: translateY(-1px) !important;
    }
    .tm2-diag-wrapper .tab-panel {
      background: transparent !important;
      border: none !important;
      padding: 0 !important;
    }
    .tm2-diag-wrapper * {
      font-family: 'Inter', sans-serif !important;
    }
    /* Style diagnosis cards inside wrapper */
    .tm2-diag-wrapper .diagnosis-card,
    .tm2-diag-wrapper .adjustment-card,
    .tm2-diag-wrapper .key-driver-insights {
      background: var(--mm-surface) !important;
      border: 1px solid var(--mm-border) !important;
      border-radius: 10px !important;
      padding: 14px !important;
      margin-bottom: 10px !important;
      box-shadow: var(--mm-shadow-sm) !important;
      transition: box-shadow .18s, transform .18s !important;
    }
    .tm2-diag-wrapper .diagnosis-card:hover,
    .tm2-diag-wrapper .adjustment-card:hover {
      box-shadow: 0 6px 24px rgba(0,0,0,.09) !important;
      transform: translateY(-1px) !important;
    }
    .tm2-diag-wrapper h3, .tm2-diag-wrapper h4 {
      font-size: 13px !important;
      font-weight: 700 !important;
      color: var(--mm-text) !important;
      letter-spacing: -0.01em !important;
      margin-bottom: 8px !important;
    }
    .tm2-diag-wrapper .diagnosis-grid {
      display: grid !important;
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
    .tm2-diag-wrapper .metric-value.deviation-badge.positive { color: #2D9B6F !important; }
    .tm2-diag-wrapper .metric-value.deviation-badge.negative { color: var(--mm-accent) !important; }
    .tm2-diag-wrapper .driver-tag {
      background: var(--mm-bg) !important;
      border: 1px solid var(--mm-border) !important;
      border-radius: 5px !important;
      padding: 2px 8px !important;
      font-size: 10px !important;
      color: var(--mm-text-muted) !important;
      font-weight: 600 !important;
    }
    .tm2-diag-wrapper .confidence-bar-fill {
      background: var(--mm-accent) !important;
      border-radius: 2px !important;
    }

    /* ── Interactive elements ── */
    .tm2-upload {
      transition: border-color .18s, background .18s, transform .18s, box-shadow .18s;
    }
    .tm2-upload:hover {
      border-color: var(--mm-accent) !important;
      background: rgba(232,89,60,.03) !important;
      transform: translateY(-2px);
      box-shadow: 0 8px 28px rgba(0,0,0,.08) !important;
    }
    .tm2-filter-row {
      transition: background .15s, border-color .15s;
    }
    .tm2-filter-row:hover {
      background: rgba(26,25,22,.03) !important;
    }
    .tm2-tab {
      transition: all .15s ease;
      cursor: pointer;
    }
    .tm2-tab:hover:not(.is-active) {
      border-color: var(--mm-text) !important;
      color: var(--mm-text) !important;
    }
    .tm2-train-btn {
      transition: transform .18s cubic-bezier(.22,.68,0,1.2), box-shadow .18s;
    }
    .tm2-train-btn:not(:disabled):hover {
      transform: translateY(-2px) !important;
    }
    .tm2-train-btn:not(:disabled):active {
      transform: translateY(0) !important;
    }
    .tm2-vis-card {
      transition: box-shadow .18s, transform .18s;
    }
    .tm2-vis-card:hover {
      box-shadow: 0 8px 28px rgba(0,0,0,.1) !important;
      transform: translateY(-1px);
    }
  `;
  document.head.appendChild(s);
}

/* ─────────────────────────────────────────
   TRAINING STEP SEQUENCE
───────────────────────────────────────────*/
const STEPS = [
  { label:"Loading dataset",         sub:"Parsing CSV · applying filters",         dur:1800 },
  { label:"Preprocessing features",  sub:"Normalising · signal augmentation",       dur:2200 },
  { label:"Fine-tuning DeepAR",      sub:"ml.m5.xlarge · SageMaker job triggered",  dur:2800 },
  { label:"Evaluating accuracy",     sub:"MAPE · RMSE · 18-month backtest",         dur:2000 },
];

const StepSequence = ({ active }) => {
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (!active) { setStep(-1); return; }
    let i = 0; setStep(0);
    const tick = () => {
      i++;
      if (i < STEPS.length) { setStep(i); setTimeout(tick, STEPS[i].dur); }
    };
    setTimeout(tick, STEPS[0].dur);
  }, [active]);

  if (!active) return null;

  return (
    <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:5, animation:"tm2-in .3s ease both" }}>
      {STEPS.map((s, i) => {
        const done    = i < step;
        const current = i === step;
        const pending = i > step;
        return (
          <div key={i} style={{
            display:"flex", alignItems:"center", gap:12,
            padding:"9px 14px", borderRadius:9,
            background: current ? "rgba(232,89,60,.05)" : "transparent",
            border:`1px solid ${current ? "rgba(232,89,60,.18)" : "transparent"}`,
            opacity: pending ? 0.28 : 1,
            transition:"all .3s ease",
            animation: current ? "tm2-step-in .3s ease both" : "none",
          }}>
            <div style={{
              width:22, height:22, borderRadius:6, flexShrink:0,
              display:"flex", alignItems:"center", justifyContent:"center",
              background: done ? "rgba(45,155,111,.1)" : current ? "rgba(232,89,60,.1)" : "var(--mm-bg)",
              border:`1px solid ${done?"rgba(45,155,111,.28)":current?"rgba(232,89,60,.22)":"var(--mm-border)"}`,
              transition:"all .3s", fontSize:10,
            }}>
              {done
                ? <span style={{color:"#2D9B6F",fontWeight:800}}>✓</span>
                : current
                ? <div style={{width:5,height:5,borderRadius:"50%",background:"var(--mm-accent)",animation:"tm2-dot .8s ease infinite"}}/>
                : <div style={{width:4,height:4,borderRadius:"50%",background:"var(--mm-border)"}}/>
              }
            </div>
            <div style={{flex:1}}>
              <div style={{
                fontSize:11.5, fontWeight:600, letterSpacing:"-0.01em",
                color: done?"#2D9B6F":current?"var(--mm-text)":"var(--mm-text-muted)",
                transition:"color .3s",
              }}>{s.label}</div>
              <div style={{fontSize:9,color:"var(--mm-text-hint)",marginTop:1,fontWeight:500}}>{s.sub}</div>
            </div>
            {current && (
              <div style={{display:"flex",gap:3,flexShrink:0}}>
                {[0,1,2].map(d=>(
                  <div key={d} style={{
                    width:3,height:3,borderRadius:"50%",background:"var(--mm-accent)",
                    animation:`tm2-dot .9s ease ${d*.2}s infinite`,
                  }}/>
                ))}
              </div>
            )}
            {done && <span style={{fontSize:9,fontWeight:700,color:"#2D9B6F",letterSpacing:"0.04em",flexShrink:0}}>DONE</span>}
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────
   MAIN
───────────────────────────────────────────*/
export default function TrainModel() {
  const { filters }       = useOutletContext();
  const [activeTab,       setActiveTab]       = useState("regressor");
  const [file,            setFile]            = useState(null);
  const [selectedDriver,  setSelectedDriver]  = useState(null);
  const [fetchInsightsFn, setFetchInsightsFn] = useState(null);
  const [isTraining,      setIsTraining]      = useState(false);
  const [trainDone,       setTrainDone]       = useState(false);
  const [dragOver,        setDragOver]        = useState(false);
  const insightsRef = useRef(null);

  useEffect(() => { injectStyles(); }, []);

  const item_id = [filters.SKU, filters.Channel, filters.City, filters.Distributor]
    .filter(v => v && v !== "ALL").join("_") || "ALL_ALL_ALL_ALL";

  const activeFilters = [
    { k:"SKU",         v:filters.SKU         },
    { k:"Channel",     v:filters.Channel     },
    { k:"City",        v:filters.City        },
    { k:"Distributor", v:filters.Distributor },
  ];
  const hasActive = activeFilters.some(f => f.v && f.v !== "ALL");

  const handleTrain = async () => {
    try {
      setIsTraining(true);
      setTrainDone(false);

      const res = await fetch(`${NGROK_URL}/train`, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ item_id, use_existing_data:true }),
      });
      const result = await res.json();
      console.log("Training result:", result);

      setTrainDone(true);
      setTimeout(() => {
        insightsRef.current?.scrollIntoView({ behavior:"smooth", block:"start" });
      }, 600);
      if (fetchInsightsFn) setTimeout(() => fetchInsightsFn(), 900);
    } catch (err) {
      console.error("Training failed:", err);
      alert("Training failed. Check your ngrok tunnel.");
    } finally {
      setIsTraining(false);
    }
  };

  const TABS = [
    { key:"regressor",  label:"Regressor Agent",  icon:"📈" },
    { key:"diagnosis",  label:"Diagnosis Agent",   icon:"🔬" },
    { key:"adjustment", label:"Adjustment Agent",  icon:"⚡" },
  ];

  return (
    <div style={{ fontFamily:"'Inter',sans-serif", minHeight:"100vh", background:"var(--mm-bg)" }}>
      <div style={{ maxWidth:1400, margin:"0 auto", padding:"28px 32px" }}>

        {/* ════════ HERO ════════ */}
        <div style={{ marginBottom:32, animation:"tm2-up .4s ease both" }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:8,
            fontSize:10, fontWeight:700, letterSpacing:"0.12em",
            textTransform:"uppercase", color:"var(--mm-accent)", marginBottom:12,
          }}>
            <span style={{
              width:5, height:5, borderRadius:"50%",
              background:"var(--mm-accent)", display:"inline-block",
              animation:"tm2-glow 2s ease infinite",
            }}/>
            Model Training
          </div>
          <h1 style={{
            fontSize:28, fontWeight:900, letterSpacing:"-0.035em",
            color:"var(--mm-text)", lineHeight:1.15, marginBottom:10,
          }}>
            Train a new forecast model
          </h1>
          <p style={{
            fontSize:13, color:"var(--mm-text-muted)", lineHeight:1.7,
            maxWidth:520, fontWeight:400,
          }}>
            Upload new training data or fine-tune directly on your selected filters.
            The model retrains on DeepAR and refreshes all agent insights automatically.
          </p>
        </div>

        {/* ════════ CONFIG ROW ════════ */}
        <div style={{
          display:"grid", gridTemplateColumns:"1fr 1fr",
          gap:16, marginBottom:20,
          animation:"tm2-up .4s .05s ease both",
        }}>

          {/* Upload card — 3D effect */}
          <div
            className="tm2-upload"
            onClick={() => document.getElementById("tm2-file").click()}
            onDragOver={e=>{ e.preventDefault(); setDragOver(true); }}
            onDragLeave={()=>setDragOver(false)}
            onDrop={e=>{ e.preventDefault(); setDragOver(false); const f=e.dataTransfer.files[0]; if(f?.name.endsWith(".csv")) setFile(f); }}
            style={{
              background: file
                ? "linear-gradient(145deg,rgba(45,155,111,.07) 0%,var(--mm-surface) 100%)"
                : "var(--mm-surface)",
              border: `2px dashed ${dragOver?"var(--mm-accent)":file?"#2D9B6F":"var(--mm-border)"}`,
              borderRadius:16,
              padding:"36px 28px",
              textAlign:"center",
              cursor:"pointer",
              /* 3D depth */
              boxShadow: dragOver
                ? "0 16px 48px rgba(232,89,60,.15), 0 4px 12px rgba(0,0,0,.06), inset 0 1px 0 rgba(255,255,255,.8)"
                : "0 4px 16px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.04), inset 0 1px 0 rgba(255,255,255,.8)",
              position:"relative", overflow:"hidden",
            }}
          >
            <input id="tm2-file" type="file" accept=".csv" style={{display:"none"}}
              onChange={e=>setFile(e.target.files[0])}/>

            {/* Subtle bg pattern */}
            <div style={{
              position:"absolute", inset:0, opacity:.025,
              backgroundImage:"radial-gradient(circle, #1A1916 1px, transparent 1px)",
              backgroundSize:"20px 20px", pointerEvents:"none",
            }}/>

            <div style={{
              width:52, height:52, borderRadius:14, margin:"0 auto 16px",
              display:"flex", alignItems:"center", justifyContent:"center",
              background: file ? "rgba(45,155,111,.12)" : "var(--mm-bg)",
              border:`1.5px solid ${file?"rgba(45,155,111,.3)":"var(--mm-border)"}`,
              fontSize:22,
              boxShadow: file
                ? "0 4px 14px rgba(45,155,111,.2)"
                : "0 2px 8px rgba(0,0,0,.06), inset 0 1px 0 rgba(255,255,255,.9)",
              animation: file ? "none" : "tm2-float 3s ease infinite",
            }}>
              {file ? "✓" : "↑"}
            </div>

            {file ? (
              <>
                <div style={{fontSize:13,fontWeight:700,color:"#2D9B6F",marginBottom:4,letterSpacing:"-0.01em"}}>
                  {file.name}
                </div>
                <div style={{fontSize:10,color:"var(--mm-text-hint)",fontWeight:500}}>
                  {(file.size/1024).toFixed(1)} KB · Click to replace
                </div>
              </>
            ) : (
              <>
                <div style={{fontSize:14,fontWeight:700,color:"var(--mm-text)",marginBottom:5,letterSpacing:"-0.01em"}}>
                  Upload Training Data
                </div>
                <div style={{fontSize:11,color:"var(--mm-text-hint)",lineHeight:1.6}}>
                  Drag & drop a CSV file here<br/>or click to browse
                </div>
                <div style={{
                  display:"inline-flex", alignItems:"center", gap:6,
                  marginTop:14, fontSize:9, fontWeight:600,
                  textTransform:"uppercase", letterSpacing:"0.1em",
                  color:"var(--mm-text-hint)",
                  background:"var(--mm-bg)", padding:"4px 10px",
                  borderRadius:20, border:"1px solid var(--mm-border)",
                }}>
                  .CSV files only
                </div>
              </>
            )}
          </div>

          {/* Filters card — 3D effect */}
          <div style={{
            background:"var(--mm-surface)",
            borderRadius:16,
            padding:"22px 24px",
            border:"1px solid var(--mm-border)",
            boxShadow:"0 4px 16px rgba(0,0,0,.06),0 1px 3px rgba(0,0,0,.04),inset 0 1px 0 rgba(255,255,255,.8)",
            position:"relative", overflow:"hidden",
          }}>
            {/* Top accent */}
            <div style={{
              position:"absolute", top:0, left:0, right:0, height:2,
              background: hasActive
                ? "linear-gradient(90deg,var(--mm-accent),#E8A23C)"
                : "var(--mm-border)",
            }}/>

            <div style={{
              fontSize:9, fontWeight:700, textTransform:"uppercase",
              letterSpacing:"0.12em", color:"var(--mm-text-hint)", marginBottom:16,
            }}>
              Training scope — active filters
            </div>

            <div style={{display:"flex",flexDirection:"column",gap:0,borderRadius:10,overflow:"hidden",border:"1px solid var(--mm-border)"}}>
              {activeFilters.map(({ k, v }, i) => {
                const active = v && v !== "ALL";
                return (
                  <div key={k} className="tm2-filter-row" style={{
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                    padding:"11px 14px",
                    background: active ? "var(--mm-surface)" : "var(--mm-bg)",
                    borderBottom: i<3 ? "1px solid var(--mm-border-light)" : "none",
                  }}>
                    <span style={{
                      fontSize:9, fontWeight:700, textTransform:"uppercase",
                      letterSpacing:"0.1em", color:"var(--mm-text-hint)",
                    }}>{k}</span>
                    <span style={{
                      fontSize:11.5, fontWeight:700,
                      color: active ? "var(--mm-accent)" : "var(--mm-text-hint)",
                    }}>
                      {active ? v : "All"}
                    </span>
                  </div>
                );
              })}
            </div>

            {!hasActive && (
              <div style={{
                marginTop:12, padding:"9px 12px",
                background:"rgba(232,89,60,.05)",
                border:"1px solid rgba(232,89,60,.15)",
                borderRadius:8,
                fontSize:10, color:"rgba(232,89,60,.8)", lineHeight:1.5, fontWeight:500,
              }}>
                No filters selected — training on full dataset
              </div>
            )}
          </div>
        </div>

        {/* ════════ TRAIN BUTTON ════════ */}
        <div style={{ marginBottom:32, animation:"tm2-up .4s .1s ease both" }}>
          <button
            className="tm2-train-btn"
            onClick={handleTrain}
            disabled={isTraining}
            style={{
              width:"100%", border:"none", borderRadius:14,
              padding:"17px 0",
              background: isTraining
                ? "var(--mm-bg)"
                : trainDone
                ? "linear-gradient(135deg,#1A8A58 0%,#2D9B6F 100%)"
                : "linear-gradient(135deg,#1A1916 0%,#2C2A27 100%)",
              color: isTraining ? "var(--mm-text-muted)" : "#fff",
              fontSize:15, fontWeight:700, letterSpacing:"-0.01em",
              cursor: isTraining ? "not-allowed" : "pointer",
              fontFamily:"'Inter',sans-serif",
              display:"flex", alignItems:"center", justifyContent:"center", gap:10,
              boxShadow: isTraining
                ? "none"
                : trainDone
                ? "0 8px 28px rgba(45,155,111,.35),inset 0 1px 0 rgba(255,255,255,.15)"
                : "0 8px 32px rgba(0,0,0,.22),0 2px 8px rgba(0,0,0,.1),inset 0 1px 0 rgba(255,255,255,.1),inset 0 -1px 0 rgba(0,0,0,.2)",
              border: isTraining ? "1px solid var(--mm-border)" : "none",
              transition:"all .2s cubic-bezier(.22,.68,0,1.2)",
            }}
          >
            {isTraining ? (
              <>
                <div style={{
                  width:15,height:15,borderRadius:"50%",
                  border:"2px solid var(--mm-accent)",borderTopColor:"transparent",
                  animation:"tm2-spin .6s linear infinite",flexShrink:0,
                }}/>
                Fine-tuning DeepAR model…
              </>
            ) : trainDone ? (
              <>
                <span style={{fontSize:17,animation:"tm2-success .5s ease both"}}>✓</span>
                Training complete — insights refreshed
              </>
            ) : (
              <>
                <span style={{fontSize:18}}>⚡</span>
                Start Training
              </>
            )}
          </button>

          {/* Step sequence */}
          <StepSequence active={isTraining}/>

          {/* Progress bar while training */}
          {isTraining && (
            <div style={{marginTop:14,animation:"tm2-in .3s ease both"}}>
              <div style={{height:3,background:"var(--mm-bg)",borderRadius:2,overflow:"hidden"}}>
                <div style={{
                  height:"100%",borderRadius:2,
                  background:"linear-gradient(90deg,var(--mm-accent),#E8A23C,var(--mm-accent))",
                  backgroundSize:"200% 100%",
                  animation:"tm2-bar 9s ease forwards",
                }}/>
              </div>
            </div>
          )}

          {/* Success banner */}
          {trainDone && !isTraining && (
            <div style={{
              marginTop:14,padding:"14px 18px",
              background:"rgba(45,155,111,.07)",
              border:"1px solid rgba(45,155,111,.22)",
              borderRadius:12,
              display:"flex",alignItems:"center",gap:12,
              animation:"tm2-in .4s ease both",
            }}>
              <div style={{
                width:36,height:36,borderRadius:10,flexShrink:0,
                background:"rgba(45,155,111,.12)",
                border:"1px solid rgba(45,155,111,.25)",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:17,
              }}>✓</div>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#2D9B6F",marginBottom:2,letterSpacing:"-0.01em"}}>
                  Model successfully fine-tuned
                </div>
                <div style={{fontSize:11,color:"var(--mm-text-muted)",lineHeight:1.55}}>
                  All agent insights have been automatically refreshed with the new model weights.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ════════ INSIGHTS SECTION ════════ */}
        <div ref={insightsRef}>
          {/* Section divider */}
          <div style={{
            display:"flex", alignItems:"center", gap:14,
            marginBottom:20,
            animation:"tm2-up .4s .15s ease both",
          }}>
            <div style={{flex:1,height:1,background:"var(--mm-border)"}}/>
            <div style={{
              fontSize:9, fontWeight:700, textTransform:"uppercase",
              letterSpacing:"0.14em", color:"var(--mm-text-hint)",
              background:"var(--mm-bg)", padding:"5px 14px",
              border:"1px solid var(--mm-border)", borderRadius:20,
              whiteSpace:"nowrap",
            }}>
              Agent Insights
            </div>
            <div style={{flex:1,height:1,background:"var(--mm-border)"}}/>
          </div>

          {/* Tab bar — clean, premium */}
          <div style={{
            display:"grid", gridTemplateColumns:"repeat(3,1fr)",
            gap:8, marginBottom:20,
            animation:"tm2-up .4s .18s ease both",
          }}>
            {TABS.map(({ key, label, icon }) => (
              <button
                key={key}
                className={`tm2-tab${activeTab===key?" is-active":""}`}
                onClick={() => setActiveTab(key)}
                style={{
                  padding:"12px 16px",
                  border:`1px solid ${activeTab===key?"var(--mm-text)":"var(--mm-border)"}`,
                  borderRadius:10, cursor:"pointer",
                  background: activeTab===key ? "var(--mm-text)" : "var(--mm-surface)",
                  color: activeTab===key ? "var(--mm-surface)" : "var(--mm-text-muted)",
                  fontSize:12, fontWeight:600,
                  fontFamily:"'Inter',sans-serif",
                  letterSpacing:"-0.01em",
                  display:"flex", alignItems:"center", justifyContent:"center", gap:7,
                  /* 3D depth on active */
                  boxShadow: activeTab===key
                    ? "0 4px 14px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.1)"
                    : "0 1px 3px rgba(0,0,0,.04)",
                }}
              >
                <span style={{fontSize:14}}>{icon}</span>
                {label}
              </button>
            ))}
          </div>

          {/* Two-column layout — scrollable */}
          <div style={{
            display:"grid", gridTemplateColumns:"1.55fr 1fr",
            gap:16, alignItems:"start",
            animation:"tm2-up .4s .2s ease both",
          }}>

            {/* LEFT — DiagnosisTabs with internal tabs hidden */}
            <div
              className="tm2-diag-wrapper"
              style={{
                background:"var(--mm-surface)",
                border:"1px solid var(--mm-border)",
                borderRadius:14, overflow:"hidden",
                boxShadow:"0 4px 16px rgba(0,0,0,.06),0 1px 3px rgba(0,0,0,.04),inset 0 1px 0 rgba(255,255,255,.7)",
                /* Make it scrollable */
                maxHeight:"calc(100vh - 120px)",
                overflowY:"auto",
                scrollbarWidth:"thin",
                scrollbarColor:"var(--mm-border) transparent",
              }}
            >
              <div style={{
                padding:"13px 18px",
                borderBottom:"1px solid var(--mm-border)",
                display:"flex", justifyContent:"space-between", alignItems:"center",
                background:"var(--mm-surface)",
                position:"sticky", top:0, zIndex:2,
              }}>
                <div>
                  <div style={{fontSize:12,fontWeight:700,letterSpacing:"-0.01em"}}>
                    {TABS.find(t=>t.key===activeTab)?.label}
                  </div>
                  <div style={{fontSize:10,color:"var(--mm-text-hint)",marginTop:1}}>
                    {activeTab==="regressor"  && "Key drivers · seasonality · anomalies"}
                    {activeTab==="diagnosis"  && "Backtesting findings · error patterns"}
                    {activeTab==="adjustment" && "Fine-tune actions · confidence scores"}
                  </div>
                </div>
                {trainDone && (
                  <div style={{
                    fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,
                    background:"rgba(45,155,111,.1)",border:"1px solid rgba(45,155,111,.2)",color:"#2D9B6F",
                  }}>
                    ● Updated
                  </div>
                )}
              </div>
              <div style={{ padding:"4px 0" }}>
                <DiagnosisTabs
                  onDriverSelect={setSelectedDriver}
                  onTabChange={setActiveTab}
                  onReady={(fn) => setFetchInsightsFn(() => fn)}
                />
              </div>
            </div>

            {/* RIGHT — Visualisation (scrollable) */}
            <div style={{
              display:"flex", flexDirection:"column", gap:14,
              maxHeight:"calc(100vh - 120px)",
              overflowY:"auto",
              scrollbarWidth:"thin",
              scrollbarColor:"var(--mm-border) transparent",
              paddingRight:2,
            }}>

              {/* Regressor */}
              {activeTab === "regressor" && (
                <>
                  <div className="mm-card tm2-vis-card" style={{
                    padding:0, overflow:"hidden",
                    boxShadow:"0 4px 16px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.7)",
                    borderRadius:14,
                  }}>
                    <div style={{
                      padding:"12px 16px", borderBottom:"1px solid var(--mm-border)",
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                    }}>
                      <div>
                        <div style={{fontSize:11,fontWeight:700,letterSpacing:"-0.01em"}}>Overall Trend</div>
                        <div style={{fontSize:10,color:"var(--mm-text-hint)",marginTop:1}}>Monthly sales across all periods</div>
                      </div>
                      <div style={{
                        fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:600,
                        background:"rgba(45,155,111,.1)",border:"1px solid rgba(45,155,111,.2)",color:"#2D9B6F",
                      }}>● Live</div>
                    </div>
                    <div style={{padding:"12px 14px"}}>
                      <DriverSalesChart itemId={item_id}/>
                    </div>
                  </div>

                  {selectedDriver ? (
                    <div className="mm-card tm2-vis-card" style={{
                      padding:0, overflow:"hidden",
                      boxShadow:"0 4px 16px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.7)",
                      borderRadius:14,
                    }}>
                      <div style={{
                        padding:"12px 16px", borderBottom:"1px solid var(--mm-border)",
                        display:"flex", alignItems:"flex-start", gap:10,
                      }}>
                        <div style={{
                          width:32,height:32,borderRadius:8,flexShrink:0,
                          background:"rgba(232,89,60,.1)",border:"1px solid rgba(232,89,60,.2)",
                          display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,
                        }}>🔍</div>
                        <div>
                          <div style={{fontSize:11,fontWeight:700,letterSpacing:"-0.01em",marginBottom:2}}>
                            {selectedDriver.driver}
                          </div>
                          <div style={{fontSize:10,color:"var(--mm-text-muted)",lineHeight:1.5}}>
                            {selectedDriver.reason}
                          </div>
                        </div>
                      </div>
                      <div style={{padding:"12px 14px"}}>
                        <DriverSalesChart itemId={item_id} months={selectedDriver?.Months||""}/>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      padding:"28px 20px", textAlign:"center",
                      background:"var(--mm-surface)",
                      border:"2px dashed var(--mm-border)",
                      borderRadius:14,
                    }}>
                      <div style={{
                        width:44,height:44,borderRadius:12,margin:"0 auto 12px",
                        background:"var(--mm-bg)",border:"1px solid var(--mm-border)",
                        display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,
                        animation:"tm2-float 3s ease infinite",
                      }}>🔍</div>
                      <div style={{fontSize:12,fontWeight:600,color:"var(--mm-text)",marginBottom:5}}>
                        Select a key driver
                      </div>
                      <div style={{fontSize:11,color:"var(--mm-text-hint)",lineHeight:1.6}}>
                        Click any driver card in the insights panel to see its impact over time
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Diagnosis */}
              {activeTab === "diagnosis" && (
                <div className="mm-card tm2-vis-card" style={{
                  padding:0, overflow:"hidden",
                  boxShadow:"0 4px 16px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.7)",
                  borderRadius:14,
                }}>
                  <div style={{
                    padding:"12px 16px", borderBottom:"1px solid var(--mm-border)",
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                  }}>
                    <div>
                      <div style={{fontSize:11,fontWeight:700,letterSpacing:"-0.01em"}}>Forecast Summary</div>
                      <div style={{fontSize:10,color:"var(--mm-text-hint)",marginTop:1}}>Predicted vs actual comparison</div>
                    </div>
                  </div>
                  <div style={{padding:"14px 16px"}}>
                    <ForecastSummary/>
                  </div>
                </div>
              )}

              {/* Adjustment */}
              {activeTab === "adjustment" && (
                <div className="mm-card tm2-vis-card" style={{
                  padding:0, overflow:"hidden",
                  boxShadow:"0 4px 16px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.7)",
                  borderRadius:14,
                }}>
                  <div style={{
                    padding:"12px 16px", borderBottom:"1px solid var(--mm-border)",
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                  }}>
                    <div>
                      <div style={{fontSize:11,fontWeight:700,letterSpacing:"-0.01em"}}>Final Forecasts</div>
                      <div style={{fontSize:10,color:"var(--mm-text-hint)",marginTop:1}}>Adjusted values · production-ready</div>
                    </div>
                    <div style={{
                      fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:600,
                      background:"rgba(45,155,111,.1)",border:"1px solid rgba(45,155,111,.2)",color:"#2D9B6F",
                    }}>● Adjusted</div>
                  </div>
                  <div style={{padding:"14px 16px"}}>
                    <ForecastAdjusted/>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}