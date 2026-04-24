import { useOutletContext, useNavigate } from "react-router-dom";
import './Dashboard.css';
import React, { useState } from "react";
import DiagnosisTabs from "../DiagnosisTabs/DiagnosisTabs";
import DriverSalesChart from "../Charts/DriverSalesChart";
import ForecastSummary from "../ForecastSummary/ForecastSummary";
import ForecastAdjusted from "../ForecastSummary/ForecastAdjusted";
export default function Dashboard() {
  const { filters } = useOutletContext();
  const [filters2, setFilters] = useState({
      SKU: "ALL",
      Channel: "ALL",
      Distributor: "ALL",
      City: "ALL",
    });
  const effectiveFilters = 
  filters && Object.keys(filters).length > 0 ? filters : filters2;
  const navigate = useNavigate();
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [activeTab, setActiveTab] = useState("regressor");

  const handleFilters = (f) => setFilters(f);

  const item_id = [
  effectiveFilters.SKU,
  effectiveFilters.Channel,
  effectiveFilters.City,
  effectiveFilters.Distributor
  ].filter(Boolean).join("_");

  const renderFilterCards = () => {
    console.log(effectiveFilters)
    const activeFilters = Object.entries(effectiveFilters).filter(
      ([, value]) => value && value !== "All"
    );
    

    // Otherwise, show selected filters
    return (
      <div className="filter-cards">
        {activeFilters.map(([key, value]) => (
          <div key={key} className="filter-card">
            <span className="filter-key">{key}</span>
            <span className="filter-value">{value}</span>
          </div>
        ))}
      </div>
    );
  };


  return (
    <>
    <div className="filters-section">
        <h3>🎯 Active Filters</h3>
           {renderFilterCards()}
    </div>
    <div className="regressor-container">
        <div className="diagnosis-report">
            <DiagnosisTabs
              onDriverSelect={setSelectedDriver}
              onTabChange={setActiveTab}
            />
        </div>
        <div className="metric-container">
          {activeTab === "regressor" && (
            <div className="key-driver-insights">
              <p className="plot-heading">Plot showing the Overall trend across Months</p>
              {item_id && <DriverSalesChart itemId={item_id} />}
            </div>)}
            {activeTab === "regressor" && (selectedDriver ? (
                <>
                  <div className="key-driver-insights">
                    <h3 className="driver-name">🔍 {selectedDriver.driver}</h3>
                    <p className="driver-reason">
                      <strong>Reason:</strong> {selectedDriver.reason}
                    </p>
                    <p className="plot-heading">
                      Plot showing the impact of {selectedDriver.driver} over Months
                    </p>
                    {item_id && <DriverSalesChart
                      itemId={item_id}
                      months={selectedDriver?.Months || ""}
                    />}
                  </div>

                  
                </>
              ) : (
                <div className="video-placeholder">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="intro-video"
                  >
                    <source src="src/assets/demo_selction.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <p className="video-caption">🎬 Learn how to explore driver insights</p>
                </div>
              )
            )}
            {activeTab === "diagnosis" && (
              <div className="diagnosis-container">
                <h3 className="diagnosis-heading">Forecasts and Plots</h3>
                <ForecastSummary/>
              </div>
            )}

            {activeTab === "adjustment" && (
              <div className="adjustment-container1">
                <h3 className="diagnosis-heading">Final Forecasts</h3>
                <ForecastAdjusted/>
              </div>
            )}
        </div>
    </div>
    </>
  );
}
