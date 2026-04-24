import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./DriverSalesChart.css";

export default function DriverSalesChart({ itemId, months }) {
  const [chartData, setChartData] = useState([]);
  console.log(itemId)
  useEffect(() => {
    async function loadData() {
      try {
        // ✅ Load CSV
        const response = await fetch("/data/dataset_full_data_graph.csv");
        const csvText = await response.text();
        const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true }).data;

        // ✅ Filter by Item_id
        const filtered = parsed.filter((row) => row.Item_id?.trim() === itemId?.trim());
        if (filtered.length === 0) {
          console.log("No data found for Item_id:", itemId);
          setChartData([]);
          return;
        }

        // ✅ Handle months conditionally
        let driverMonths = [];
        if (months && months.trim() !== "") {
          driverMonths = months
            .split(",")
            .map((m) => `${m.trim()}`);
        }

        // ✅ Use all data if no months provided
        const dataForPlot =
          driverMonths.length > 0
            ? filtered.filter((row) => driverMonths.includes(row.Month?.trim()))
            : filtered;

        // ✅ Sort by month
        dataForPlot.sort((a, b) => new Date(a.Month) - new Date(b.Month));

        // ✅ Prepare chart data
        const formattedData = dataForPlot.map((row) => ({
          month: row.Month,
          sales: parseFloat(row.Sales_Units || 0),
        }));
        console.log(driverMonths);
        setChartData(formattedData);
      } catch (error) {
        console.error("Error loading CSV:", error);
      }
    }

    loadData();
  }, [itemId, months]);

  return (
    <div className="chart-card">
      {/* <h4 className="chart-title">📈 Sales Trend for {itemId}</h4> */}

      {chartData.length === 0 ? (
        <p className="chart-empty">No matching data found.</p>
      ) : (
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 4, stroke: "#2563eb", strokeWidth: 1, fill: "#fff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
