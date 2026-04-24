import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./ForecastSummary.css";

export default function ForecastSummary() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const NGROK_URL = "https://unescaped-tiresomely-doreatha.ngrok-free.dev"

    const toggleExpand = () => {
    setIsExpanded(!isExpanded);
    };

  // useEffect(() => {
  //   fetch("data/forecast_2_months.csv") // ✅ Path to your CSV file
  //     .then((res) => res.text())
  //     .then((csvText) => {
  //       const parsed = Papa.parse(csvText, {
  //         header: true,
  //         skipEmptyLines: true,
  //       }).data;

  //       // ✅ Prepare data with deviation
  //       const formatted = parsed.map((row) => ({
  //         ...row,
  //         Forecast: parseFloat(row.Model_forecast || 0),
  //         Actual: parseFloat(row.Sales_Units || 0),
  //         Deviation: parseFloat(row.Sales_Units || 0) - parseFloat(row.Model_forecast || 0),
  //       }));

  //       setData(formatted);
  //       setFiltered(formatted);
  //     })
  //     .catch((err) => console.error("Error loading CSV:", err));
  // }, []);

  const fetchForecast = () => {
    fetch(`${NGROK_URL}/get_forecast_csv`, {
      headers: { "ngrok-skip-browser-warning": "true" },
    })
      .then((res) => res.json())
      .then((rows) => {
        const formatted = rows.map((row) => ({
          ...row,
          Forecast: parseFloat(row.Model_forecast || 0),
          Actual: parseFloat(row.Sales_Units || 0),
          Deviation:
            parseFloat(row.Sales_Units || 0) -
            parseFloat(row.Model_forecast || 0),
        }));

        setData(formatted);
        setFiltered(formatted);
        console.log("Results Fetched")
      })
      .catch((err) => console.error("Error loading CSV:", err));
  };

  useEffect(() => {
    fetchForecast();
  }, []);



  // ✅ Filter as user types
  useEffect(() => {
    const lower = search.toLowerCase();
    const filteredRows = data.filter((row) =>
      row.Item_id?.toLowerCase().includes(lower)
    );
    setFiltered(filteredRows);
  }, [search, data]);

  const handleRowClick = (item) => {
    if (selectedItem === null) {
        setSelectedItem(item.Item_id);
        setSelectedDate(item.Month)
        console.log("Selected Item ID:", item.Item_id);
    }
    if (selectedItem === item.Item_id && selectedDate === item.Month) {
        setSelectedItem(null);
        setSelectedDate(null)
        console.log("De Selected Item ID:", item.Item_id);
    }
    else {
        setSelectedItem(item.Item_id);
        setSelectedDate(item.Month)
        console.log("Selected Item ID:", item.Item_id);
    }
  };

  return (
    <div className="diagnosis-container2">
      <h3>📊 Two Months forecast for testing</h3>

      {/* 🔍 Search Bar */}
      {/* <input
        type="text"
        placeholder="Search (e.g. Aer_Spray_GT_Bengaluru_D060)"
        className="search-bar"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      /> */}

      {/* 🧾 Table */}
      <div className={`table-container2 ${isExpanded ? 'expanded' : ''}`}>
        <div className="expand-refresh-btn">
          <input
            type="text"
            placeholder="Search (e.g. Aer_Spray_GT_Bengaluru_D060)"
            className="search-bar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button 
              className="expand-btn" 
              onClick={toggleExpand}
              title={isExpanded ? "Collapse table" : "Expand table"}
          >
              {isExpanded ? '✕' : '⛶'}
          </button>
          <button className="expand-btn"  onClick={fetchForecast}>
            ↻
          </button>
        </div>
        
        <table className="diagnosis-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>SKU</th>
              <th>Forecast</th>
              <th>Actual</th>
              <th>City</th>
              <th>Channel</th>
              <th>Distributor</th>
              <th>Deviation</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, i) => (
              <tr
                key={i}
                className={
                  selectedItem === row.Item_id && selectedDate === row.Month ? "selected-row" : ""
                }
                onClick={() => handleRowClick(row)}
              >
                
                <td>{row.Month}</td>
                <td>{row.SKU}</td>
                <td>{row.Forecast.toFixed(2)}</td>
                <td>{row.Actual}</td>
                <td>{row.City}</td>
                <td>{row.Channel}</td>
                <td>{row.Distributor}</td>
                <td
                  className={
                    row.Deviation > 0 ? "pos-dev" : row.Deviation < 0 ? "neg-dev" : ""
                  }
                >
                  {row.Deviation.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📈 Bar Chart */}
      {filtered.length > 0 && (
        <div className="chart-wrapper">
          <h4>📈 Forecast vs Actual (Top 10)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={filtered.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="SKU" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Forecast" fill="#3b82f6" />
              <Bar dataKey="Actual" fill="#ff5c5cff" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
