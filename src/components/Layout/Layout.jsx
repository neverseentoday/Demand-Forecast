import { Outlet, useNavigate, useLocation } from "react-router-dom";
import SidebarFilters from "../Sidebar/SidebarFilters";
import { useState } from "react";
import "./Layout.css";

export default function Layout() {
  const [filters, setFilters] = useState({});
  const navigate = useNavigate();
  const location = useLocation();

  const handleFilters = (f) => setFilters(f);

  // Check if we're on the train page
  const isTrainPage = location.pathname === "/train";

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar-container">
        <SidebarFilters onFilterChange={handleFilters} />
        
        <div className="accuracy-metrics">
          <div className="metrics-title">📊 Metrics</div>
          
          <div className="metrics-grid">

            {/* Small Squares */}
            <div className="metric-square">
              <div className="metric-value-lay">1.2K</div>
              <div className="metric-label-lay">Total Predictions</div>
            </div>

            <div className="metric-square">
              <div className="metric-value-lay">80%</div>
              <div className="metric-label-lay">Accuracy</div>
              <div className="metric-label-lay-class">(Base)</div>
            </div>

            <div className="metric-square">
              <div className="metric-value-lay">84%</div>
              <div className="metric-label-lay">Accuracy</div>
              <div className="metric-label-lay-class">(Agentic AI)</div>
            </div>

            <div className="metric-square">
              <div className="metric-value-lay">0.85</div>
              <div className="metric-label-lay">R2-Score</div>
              <div className="metric-label-lay-class">(Agentic AI)</div>
            </div>

            <div className="metric-square">
              <div className="metric-value-lay">0.67</div>
              <div className="metric-label-lay">MAE</div>
              <div className="metric-label-lay-class">(Agentic AI)</div>
            </div>

            <div className="metric-square highlight">
              <div className="metric-value-lay">5%</div>
              <div className="metric-label-lay">overall improvement</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="header-bar">
          <h1>{isTrainPage ? "🧠 Train a New Model" : "📊 Multi-Agent XAI Forecasting with Dynamic Adjustments"}</h1>
          <button
            className="train-btn"
            onClick={() => navigate(isTrainPage ? "/" : "/train")}
          >
            {isTrainPage ? "⬅️ Back to Dashboard" : "🚀 Train New Model"}
          </button>
        </div>

        {/* Page Content */}
        <Outlet context={{ filters }} />
      </div>
    </div>
  );
}
