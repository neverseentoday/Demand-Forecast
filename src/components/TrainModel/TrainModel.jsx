import React, {useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import "./TrainModel.css";
import DiagnosisTabs from "../DiagnosisTabs/DiagnosisTabs";
import DriverSalesChart from "../Charts/DriverSalesChart";
import ForecastSummary from "../ForecastSummary/ForecastSummary";
import ForecastAdjusted from "../ForecastSummary/ForecastAdjusted";
import { ColumnsSettings } from "lucide-react";

export default function TrainModel() {
  const { filters } = useOutletContext();
  const [activeTab, setActiveTab] = useState("regressor");
  const [file, setFile] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [fetchInsightsFn, setFetchInsightsFn] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [dots, setDots] = useState(1);
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };
  const NGROK_URL = "https://unescaped-tiresomely-doreatha.ngrok-free.dev"
  const item_id = [
        filters.SKU,
        filters.Channel,
        filters.City,
        filters.Distributor
      ].join("_");
   
  useEffect(() => {
  let interval;

  if (isTraining) {
    interval = setInterval(() => {
      setDots((d) => (d === 3 ? 1 : d + 1)); // cycle 1 → 2 → 3 → 1
    }, 500); // update every 0.5 sec
  } else {
    setDots(1); // reset
  }

  return () => clearInterval(interval);
}, [isTraining]);


  const handleTrain = async () => {
    try {
      setIsTraining(true);   // ⬅️ Start animation

      alert("🚀 Training started using existing dataset & filters");

      const response = await fetch(`${NGROK_URL}/train`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_id: item_id,
          use_existing_data: true
        }),
      });

      const result = await response.json();
      console.log("Training Result:", result);

      alert("🎉 Training completed!");

      if (fetchInsightsFn) {
        await fetchInsightsFn();
        alert("🔄 Insights refreshed!");
      }

    } catch (error) {
      console.error("Training failed", error);
      alert("❌ Error triggering training. Check console.");
    } finally {
      setIsTraining(false);   // ⬅️ Stop animation
    }
  };



  return (
    <>
    <div className="train-page">
      {/* <p className="train-desc">
        You can either upload a new dataset or use the existing filtered data for training.
      </p> */}

      <div className="train-section">
        <div className="upload-card">

          <label htmlFor="file-upload" className="upload-box">
            {file ? `✅ ${file.name} selected` : "📤 Upload Training Data"}
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          {/* {(file && <p className="file-info">✅ {file.name} selected</p>)} */}
        </div>

        <div className="divider">OR Train for</div>

        <div className="filters-section-train">
          {/* <pre className="filters-preview">{JSON.stringify(filters, null, 2)}</pre> */}
          <div className="filters-cards-train">
              <p className="filter-cards-train">{filters.SKU}</p>
              <p className="filter-cards-train">{filters.Channel}</p>
              <p className="filter-cards-train">{filters.Distributor}</p>
              <p className="filter-cards-train">{filters.City}</p>
          </div>
          
        </div>
      </div>

      <button className="btn-train" onClick={handleTrain} disabled={isTraining}>
        {isTraining
          ? `Training${".".repeat(dots)}`
          : "🚀 Start Training"}
      </button>
    </div>
    <div className="regressor-container">
            <div className="diagnosis-report">
                <DiagnosisTabs
                  onDriverSelect={setSelectedDriver}
                  onTabChange={setActiveTab}
                  onReady={(fn) => setFetchInsightsFn(() => fn)}  // correct wrapper
                />
            </div>
            <div className="metric-container">
              {activeTab === "regressor" && (
              <div className="key-driver-insights">
                <p className="plot-heading">Plot showing the Overall trend across Months</p>
                <DriverSalesChart itemId={item_id} />
              </div>
              )}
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
                      <DriverSalesChart
                        itemId={item_id}
                        months={selectedDriver?.Months || ""}
                      />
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
