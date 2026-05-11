import { useState, useRef, useEffect } from "react";
import "./TopNav.css";
import Papa from "papaparse";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

export default function TopNav({
  steps,
  activeStep,
  completedSteps,
  agentStatus,
  filters,
  onFilterChange,
  onNavigate,
  onTrainClick,
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const [loading, setLoading] = useState(true);
  const filterRef = useRef(null);

  // ── Load all rows from backend once on mount ──────────────────


  useEffect(() => {
    const loadCSV = () => {
      Papa.parse(`${import.meta.env.BASE_URL}data/dataset_full_data.csv`, {
        download: true,
        header: true,
        skipEmptyLines: true,

        complete: (result) => {
          try {
            const data = result.data;

            const rows = data.map((r) => {
              // If CSV already has proper columns, use them
              if (r.SKU && r.Channel && r.City && r.Distributor) {
                return {
                  SKU: r.SKU.trim(),
                  Channel: r.Channel.trim(),
                  City: r.City.trim(),
                  Distributor: r.Distributor.trim(),
                  Item_id: r.Item_id || `${r.SKU}_${r.Channel}_${r.City}_${r.Distributor}`,
                };
              }

              // Fallback: parse Item_id
              const parts = (r.Item_id || "").split("_");

              const dist = parts[parts.length - 1];
              const city = parts[parts.length - 2];
              const channel = parts[parts.length - 3];
              const sku = parts.slice(0, parts.length - 3).join("_");

              return {
                SKU: sku,
                Channel: channel,
                City: city,
                Distributor: dist,
                Item_id: r.Item_id,
              };
            }).filter(r => r.SKU && r.Channel && r.City && r.Distributor);

            // 🔥 Deduplicate
            const seen = new Set();
            const unique = rows.filter(r => {
              const key = `${r.SKU}|${r.Channel}|${r.City}|${r.Distributor}`;
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            });

            console.log(`✅ CSV loaded ${unique.length} unique filter combos`);
            setCsvData(unique);

          } catch (err) {
            console.error("CSV processing error:", err);
            setCsvData([]);
          } finally {
            setLoading(false);
          }
        },

        error: (err) => {
          console.error("CSV load error:", err);
          setCsvData([]);
          setLoading(false);
        }
      });
    };

    loadCSV();
  }, []);

  // ── Close popover on outside click ───────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilters(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Cascading filter options ──────────────────────────────────
  const uniq = (arr) => ["ALL", ...Array.from(new Set(arr.filter(Boolean))).sort()];

  const skuOptions = () =>
    uniq(csvData.map(d => d.SKU));

  const channelOptions = () => {
    const d = filters.SKU === "ALL"
      ? csvData
      : csvData.filter(r => r.SKU === filters.SKU);
    return uniq(d.map(r => r.Channel));
  };

  const distributorOptions = () => {
    let d = csvData;
    if (filters.SKU !== "ALL") d = d.filter(r => r.SKU === filters.SKU);
    if (filters.Channel !== "ALL") d = d.filter(r => r.Channel === filters.Channel);
    return uniq(d.map(r => r.Distributor));
  };

  const cityOptions = () => {
    let d = csvData;
    if (filters.SKU !== "ALL") d = d.filter(r => r.SKU === filters.SKU);
    if (filters.Channel !== "ALL") d = d.filter(r => r.Channel === filters.Channel);
    if (filters.Distributor !== "ALL") d = d.filter(r => r.Distributor === filters.Distributor);
    return uniq(d.map(r => r.City));
  };

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    // Cascade reset dependent filters
    if (key === "SKU") { updated.Channel = "ALL"; updated.Distributor = "ALL"; updated.City = "ALL"; }
    if (key === "Channel") { updated.Distributor = "ALL"; updated.City = "ALL"; }
    if (key === "Distributor") { updated.City = "ALL"; }
    onFilterChange(updated);
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== "ALL").length;

  const agentDots = [
    { key: "regressor", label: "Regressor", color: "var(--mm-agent-r)" },
    { key: "diagnosis", label: "Diagnosis", color: "var(--mm-agent-d)" },
    { key: "adjustment", label: "Adjustment", color: "var(--mm-agent-a)" },
  ];

  return (
    <header className="mm-topnav">
      {/* ── Logo ───────────────────────────────────────────── */}
      <div className="mm-topnav-logo">
        <div className="mm-logo-mark">M</div>
        <div className="mm-logo-text">
          <span className="mm-logo-name">Multi-Agent Demand Forecasting</span>
          <span className="mm-logo-sub">Powered by AWS · Agentic Forecasting</span>
        </div>
      </div>

      {/* ── Step breadcrumb ─────────────────────────────────── */}
      <nav className="mm-topnav-steps">
        {steps.map((step, idx) => {
          const isDone = completedSteps.has(step.key);
          const isActive = step.key === activeStep.key;
          const cls = isActive ? "mm-step active" : isDone ? "mm-step done" : "mm-step";
          return (
            <button key={step.key} className={cls} onClick={() => onNavigate(step)}>
              <span className="mm-step-dot" />
              <span className="mm-step-label">
                {String(idx + 1).padStart(2, "0")} {step.label}
              </span>
              {isDone && <span className="mm-step-check">✓</span>}
            </button>
          );
        })}
      </nav>

      {/* ── Right: filters + train btn ──────────────────────── */}
      <div className="mm-topnav-right" ref={filterRef}>

        {/* Filter button */}
        <button
          className={`mm-filter-btn ${activeFilterCount > 0 ? "has-filters" : ""}`}
          onClick={() => setShowFilters(v => !v)}
          title="Filters"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 2.5h12M3 7h8M5 11.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="mm-filter-badge">{activeFilterCount}</span>
          )}
        </button>

        {/* Filter popover */}
        {showFilters && (
          <div className="mm-filter-popover">
            <div className="mm-filter-popover-title">
              Filter data
              {loading && (
                <span style={{ fontSize: 10, color: "var(--mm-text-hint)", marginLeft: 8 }}>
                  loading…
                </span>
              )}
              {!loading && (
                <span style={{ fontSize: 10, color: "var(--mm-text-hint)", marginLeft: 8 }}>
                  {csvData.length} combos
                </span>
              )}
            </div>

            {[
              { key: "SKU", label: "SKU", options: skuOptions() },
              { key: "Channel", label: "Channel", options: channelOptions() },
              { key: "Distributor", label: "Distributor", options: distributorOptions() },
              { key: "City", label: "City", options: cityOptions() },
            ].map(({ key, label, options }) => (
              <div key={key} className="mm-filter-row">
                <label className="mm-filter-label">{label}</label>
                <select
                  className="mm-filter-select"
                  value={filters[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  disabled={loading}
                >
                  {options.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            ))}

            {/* Show current item_id so user can verify */}
            {activeFilterCount === 4 && (
              <div style={{ marginTop: 10, padding: "6px 8px", background: "var(--mm-bg)", borderRadius: 6, fontSize: 10, color: "var(--mm-text-hint)", wordBreak: "break-all" }}>
                item_id: <strong style={{ color: "var(--mm-accent)" }}>
                  {[filters.SKU, filters.Channel, filters.City, filters.Distributor].join("_")}
                </strong>
              </div>
            )}
          </div>
        )}

        {/* Train new model button */}
        <button className="mm-train-btn" onClick={onTrainClick}>
          Train New Model
        </button>
      </div>
    </header>
  );
}
