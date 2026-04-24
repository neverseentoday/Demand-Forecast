import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import "./ForecastSummary.css";
import Chatbot from "../ChatBot/Chatbot";

export default function ForecastAdjusted() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedSKU, setSelectedSKU] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [selectedDistributor, setSelectedDistributor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const NGROK_URL = "https://unescaped-tiresomely-doreatha.ngrok-free.dev"

    const toggleExpand = () => {
    setIsExpanded(!isExpanded);
    };

  // useEffect(() => {
  //   fetch("data/sample_output.csv") // ✅ Path to your CSV file
  //     .then((res) => res.text())
  //     .then((csvText) => {
  //       const parsed = Papa.parse(csvText, {
  //         header: true,
  //         skipEmptyLines: true,
  //       }).data;

  //       // ✅ Prepare data with deviation
  //       const formatted = parsed.map((row) => ({
  //         ...row,
  //         Actual_Forecast: parseFloat(row.Model_forecast || 0),
  //         Final_Adjusted_forecast: parseFloat(row.Agent_Adjusted_forecast || 0),
  //         Deviation: parseFloat(row.Agent_Adjusted_forecast || 0) - parseFloat(row.Model_forecast || 0),
  //       }));

  //       setData(formatted);
  //       setFiltered(formatted);
  //     })
  //     .catch((err) => console.error("Error loading CSV:", err));
  // }, []);


  const fetchForecast1 = () => {
    fetch(`${NGROK_URL}/get_forecast_csv_one_month`, {
      headers: { "ngrok-skip-browser-warning": "true" },
    })
      .then((res) => res.json())   // ✅ FIXED
      .then((rows) => {
        const formatted = rows.map((row) => ({
          ...row,
          Actual_Forecast: parseFloat(row.Model_forecast || 0),
          Final_Adjusted_forecast: parseFloat(row.Agent_Adjusted_forecast || 0),
          Deviation:
            parseFloat(row.Agent_Adjusted_forecast || 0) -
            parseFloat(row.Model_forecast || 0),
        }));

        setData(formatted);
        setFiltered(formatted);
      })
      .catch((err) => console.error("Error loading:", err));
  };

  useEffect(() => {
    fetchForecast1();
  }, []);




  // ✅ Filter as user types
  useEffect(() => {
    const lower = search.toLowerCase();
    const filteredRows = data.filter((row) =>
      row.ITEM_ID?.toLowerCase().includes(lower)
    );
    setFiltered(filteredRows);
  }, [search, data]);

    const handleRowClick = (item) => { 
        if (selectedItem === null) { 
            setSelectedItem(item.ITEM_ID); 
            setSelectedChannel(item.Channel)
            setSelectedCity(item.City)
            setSelectedDistributor(item.Distributor)
            setSelectedSKU(item.SKU)
            setSelectedDate(item.Month);
            setIsChatOpen(true); // Open chatbot
            console.log("item", item); 
            setIsExpanded(false);
        } 
        if(selectedItem === item.ITEM_ID && selectedDate === item.Month) { 
            setSelectedItem(null); 
            setSelectedDate(null);
            setSelectedChannel(null)
            setSelectedCity(null)
            setSelectedDistributor(null)
            setSelectedSKU(null)
            setIsChatOpen(false); // Close chatbot
            console.log("De Selected Item ID:", item.ITEM_ID); 
        } 
        else { 
            setSelectedItem(item.ITEM_ID); 
            setSelectedChannel(item.Channel)
            setSelectedCity(item.City)
            setSelectedDistributor(item.Distributor)
            setSelectedSKU(item.SKU)
            setSelectedDate(item.Month);
            setIsChatOpen(true); // Open chatbot
            console.log("Selected Item ID:", item.ITEM_ID); 
            setIsExpanded(false);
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
        <button className="expand-btn"  onClick={fetchForecast1}>
            ↻
          </button>
        </div>
        
        <table className="diagnosis-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>SKU</th>
              <th>Actual_Forecast</th>
              <th>Final_Adjusted_forecast</th>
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
                  selectedItem === row.ITEM_ID && selectedDate === row.Month ? "selected-row" : ""
                }
                onClick={() => handleRowClick(row)}
              >
                
                <td>{row.Month}</td>
                <td>{row.SKU}</td>
                <td>{row.Actual_Forecast.toFixed(2)}</td>
                <td>{row.Final_Adjusted_forecast}</td>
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
      <Chatbot 
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            selectedItem={selectedItem}
            selectedDate={selectedDate}
            selectedSKU={selectedSKU}
            selectedCity={selectedCity}
            selectedChannel={selectedChannel}
            selectedDistributor={selectedDistributor}
        />
    </div>
  );
}
