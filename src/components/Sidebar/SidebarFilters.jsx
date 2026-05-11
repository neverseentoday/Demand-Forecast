import React, { useState, useEffect } from "react";
import Papa from "papaparse";
import "./SidebarFilters.css";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

export default function SidebarFilters({ onFilterChange }) {
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({
    SKU: "ALL",
    Channel: "ALL",
    Distributor: "ALL",
    City: "ALL",
  });

  //oad CSV file from public/data folder
  useEffect(() => {
    Papa.parse(`${import.meta.env.BASE_URL}data/dataset_full_data.csv`, {
      download: true,
      header: true,
      complete: (result) => {
        const rows = result.data.filter((r) => r.SKU && r.Channel && r.Distributor && r.City);
        setData(rows);
      },
      error: (err) => console.error("CSV Load Error:", err),
    });
  }, []);
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const res = await fetch(`${NGROK_URL}/get_past_months_csv`, {
  //         headers: { "ngrok-skip-browser-warning": "true" },
  //       });

  //       if (!res.ok) throw new Error(`HTTP ${res.status}`);

  //       const apiData = await res.json();

  //       const rows = apiData.map((r) => ({
  //         ...r,
  //         SKU: r.Item_id?.split("_")[0] || r.Item_id
  //       }));

  //       setData(rows);
  //     } catch (err) {
  //       console.error("API Load Error:", err);
  //       setData([]); // safe fallback
  //     }
  //   };

  //   fetchData();
  // }, []);

  // Filter options cascade like Streamlit
  const getSKUOptions = () => ["ALL", ...Array.from(new Set(data.map((d) => d.SKU)))];

  const getChannelOptions = () => {
    const filtered = filters.SKU === "ALL" ? data : data.filter((d) => d.SKU === filters.SKU);
    return ["ALL", ...Array.from(new Set(filtered.map((d) => d.Channel)))];
  };

  const getDistributorOptions = () => {
    let filtered = data;
    if (filters.SKU !== "ALL") filtered = filtered.filter((d) => d.SKU === filters.SKU);
    if (filters.Channel !== "ALL") filtered = filtered.filter((d) => d.Channel === filters.Channel);
    return ["ALL", ...Array.from(new Set(filtered.map((d) => d.Distributor)))];
  };

  const getCityOptions = () => {
    let filtered = data;
    if (filters.SKU !== "ALL") filtered = filtered.filter((d) => d.SKU === filters.SKU);
    if (filters.Channel !== "ALL") filtered = filtered.filter((d) => d.Channel === filters.Channel);
    if (filters.Distributor !== "ALL")
      filtered = filtered.filter((d) => d.Distributor === filters.Distributor);
    return ["ALL", ...Array.from(new Set(filtered.map((d) => d.City)))];
  };

  // When filter changes, cascade the rest if needed
  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };

    // Reset dependent filters
    if (key === "SKU") {
      updated.Channel = "ALL";
      updated.Distributor = "ALL";
      updated.City = "ALL";
    } else if (key === "Channel") {
      updated.Distributor = "ALL";
      updated.City = "ALL";
    } else if (key === "Distributor") {
      updated.City = "ALL";
    }

    setFilters(updated);
    onFilterChange(updated);
  };

  return (
    <div className="sidebar">
      <h2 className="sidebar-title">🔍 Filters</h2>

      {/* SKU Filter */}
      <div className="filter-group">
        <label className="filter-label">SKU</label>
        <select
          className="filter-select"
          value={filters.SKU}
          onChange={(e) => handleChange("SKU", e.target.value)}
        >
          {getSKUOptions().map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>
      </div>

      {/* Channel Filter */}
      <div className="filter-group">
        <label className="filter-label">Channel</label>
        <select
          className="filter-select"
          value={filters.Channel}
          onChange={(e) => handleChange("Channel", e.target.value)}
        >
          {getChannelOptions().map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>
      </div>

      {/* Distributor Filter */}
      <div className="filter-group">
        <label className="filter-label">Distributor</label>
        <select
          className="filter-select"
          value={filters.Distributor}
          onChange={(e) => handleChange("Distributor", e.target.value)}
        >
          {getDistributorOptions().map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>
      </div>

      {/* City Filter */}
      <div className="filter-group">
        <label className="filter-label">City</label>
        <select
          className="filter-select"
          value={filters.City}
          onChange={(e) => handleChange("City", e.target.value)}
        >
          {getCityOptions().map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
