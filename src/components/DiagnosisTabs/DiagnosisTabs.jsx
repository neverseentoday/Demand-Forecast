import React, { useEffect, useState } from "react";
import DriverCards from "../Cards/DriverCards/DriverCards";
import { useOutletContext } from "react-router-dom";
import DriverSalesChart from "../Charts/DriverSalesChart";
import "./DiagnosisTabs.css";

export default function DiagnosisTabs({ onDriverSelect, onTabChange, onReady }) {
  const { filters } = useOutletContext();
  const [activeTab, setActiveTab] = useState("regressor");
  const [keyDrivers, setKeyDrivers] = useState([]);
  const [seasonality, setSeasonality] = useState("");
  const [trend, setTrend] = useState("");
  const [anomalies, setAnomalies] = useState([]);
  const [diagnosis, setDiagnosis] = useState([]);
  const [adjustments, setadjustments] = useState([]);
  const [message, setMessage] = useState("");
  const [historyData, setHistoryData] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const [itemId, setItemId] = useState("");
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev"

  useEffect(() => {
    if (onTabChange) onTabChange(activeTab);
  }, [activeTab]);



  useEffect(() => {
    const id = [
      filters.SKU,
      filters.Channel,
      filters.City,
      filters.Distributor
    ].filter(Boolean).join("_");

    setItemId(id);
  }, [filters]);


  const fetchInsights = async () => {
    if (!itemId) return;

    try {
      const res = await fetch(
        `${NGROK_URL}/get_agent_outputs?item_id=${itemId}`,
        {
          method: "GET",
          headers: { "ngrok-skip-browser-warning": "true" }
        }
      );

      const data = await res.json();
      console.log("RESULT:", data);

      if (data.history_data) {
        setHistoryData(data.history_data);
      }

      const regressor = data.regressor_agent?.[0] || {};
      setKeyDrivers((regressor.key_drivers || []).slice(0, 4));
      setSeasonality(regressor.seasonality || "");
      setTrend(regressor.trend_behavior || "");
      setAnomalies(regressor.anomalies || []);
      setDiagnosis(data.diagnosis_agent || []);
      setadjustments(data.adjustment_agent || []);

      setShowInsights(true);
      setHasLoadedOnce(true);

    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    if (onReady) {
      onReady(() => fetchInsights());  // pass callable function
    }
  }, []);

  useEffect(() => {
    if (hasLoadedOnce && itemId) {
      fetchInsights();  // auto fetch on filter change
    }
  }, [itemId]);

  return (
    <div className="tabs-container">
      {/* Tabs Header */}
      <div className="tabs-header">
        <button
          className={activeTab === "regressor" ? "tab active" : "tab"}
          onClick={() => setActiveTab("regressor")}
        >
          📈 Regressor Agent
        </button>
        <button
          className={activeTab === "diagnosis" ? "tab active" : "tab"}
          onClick={() => setActiveTab("diagnosis")}
        >
          🩺 Diagnosis Agent
        </button>
        <button
          className={activeTab === "adjustment" ? "tab active" : "tab"}
          onClick={() => setActiveTab("adjustment")}
        >
          ⚙️ Adjustment Agent
        </button>
      </div>

      {/* Tabs Content */}
      <div className="tabs-content">

        {/* Show button before fetching */}
        {!showInsights && (
          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              className="fetch-btn"
              onClick={fetchInsights}
            >
              🔍 Get Insights
            </button>
          </div>
        )}

        {showInsights && (
          <>
            {activeTab === "regressor" && (
              <div className="tab-panel">
                {/* --- Main Historical Chart --- */}
                <div style={{ marginBottom: "24px" }}>
                  <h3 style={{ marginBottom: "12px" }}>📈 Historical Sales Trend (33 Months)</h3>
                  <DriverSalesChart itemId={itemId} initialData={historyData} />
                </div>

                {/* --- Key Drivers --- */}
                <div className="Key-drivers">
                  <h3>🚀 Key Drivers</h3>
                  <DriverCards
                    keyDrivers={keyDrivers}
                    onSelectDriver={onDriverSelect}
                  />
                </div>

                {/* --- Seasonality & Trend --- */}
                <div className="analysis">
                  <div className="seasonality-trend">
                    <h3>📊 Seasonality & Trend</h3>
                    <p><strong>Seasonality:</strong> {seasonality || "N/A"}</p>
                    <p><strong>Trend:</strong> {trend || "N/A"}</p>
                  </div>

                  {/* --- Anomalies --- */}
                  <div className="anomalies">
                    <h3>⚠️ Anomalies</h3>
                    {anomalies.length > 0 ? (
                      <ul>
                        {anomalies.map((a, i) => (
                          <li key={i}>
                            <strong>{a.Month} - {a.event}:</strong> {a.reason}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No anomalies detected.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}


        {activeTab === "diagnosis" && (
          <div className="tab-panel">
            <div className="diagnosis-container1">
              <h3 className="diagnosis-title">🩺 Diagnosis Agent Insights</h3>
              {diagnosis.length === 0 ? (
                <p className="no-data">No diagnosis data available.</p>
              ) : (
                <div className="diagnosis-grid">
                  {diagnosis.map((item, index) => (
                    <div key={index} className="diagnosis-card">
                      <h4 className="month">📅 {item.Month}</h4>

                      {/* Metrics Row */}
                      <div className="metrics-row">
                        <div className="metric-item">
                          <span className="metric-label">Forecast</span>
                          <span className="metric-value">{item.Forecast.toFixed(0)}</span>
                        </div>
                        <div className="metric-item">
                          <span className="metric-label">Actual</span>
                          <span className="metric-value">{item.Actual}</span>
                        </div>
                        <div className="metric-item">
                          <span className="metric-label">Deviation</span>
                          <span
                            className={`metric-value deviation-badge ${item.DeviationPct > 0
                              ? "positive"
                              : item.DeviationPct < 0
                                ? "negative"
                                : "neutral"
                              }`}
                          >
                            {item.DeviationPct > 0 ? "↑" : item.DeviationPct < 0 ? "↓" : "−"} {Math.abs(item.DeviationPct).toFixed(2)}%
                          </span>
                        </div>
                      </div>

                      {/* Type and Drivers Section */}
                      <div className="info-section">
                        <div className="info-row single-line">
                          <div className="type-container">
                            <span className="info-label">Type:</span>
                            <span className={`type-badge ${item.Type.toLowerCase().replace(' ', '-')}`}>
                              {item.Forecast > item.Actual ? "📈 Over Forecasting" : "📉 Under Forecasting"}
                            </span>
                          </div>
                          <div className="drivers-wrapper">
                            <span className="info-label">Drivers:</span>
                            <div className="drivers-container">
                              {item.Likely_Drivers.map((driver, idx) => (
                                <span key={idx} className="driver-tag">
                                  {driver}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Reason Section */}
                      <div className="reason">
                        <strong>💡 Reason:</strong> {item.Reason}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "adjustment" && (
          <div className="adjustment-container">
            <h3 className="diagnosis-title">🩺 Adjustment Agent Insights</h3>
            {adjustments.map((item, index) => (
              <div key={index} className="adjustment-card">
                <h4 className="month">📅 {item.Month}</h4>

                <p className="adjustment-forecast">
                  <strong>Original Forecast:</strong> {item.Original_Forecast.toFixed(0)}
                </p>
                <p className="adjustment-forecast">
                  <strong>Adjusted Forecast:</strong> {item.Adjusted_Forecast.toFixed(0)}
                </p>

                <span className="adjustment-type">
                  ⚙️ {item.Adjustment_Type}
                </span>

                <div className="confidence-bar">
                  <div
                    className="confidence-bar-fill"
                    style={{ width: `${item.Confidence_Score * 100}%` }}
                  ></div>
                </div>

                <p className="adjustment-reason">
                  💡 <strong>Reason:</strong> {item.Reason}
                </p>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
