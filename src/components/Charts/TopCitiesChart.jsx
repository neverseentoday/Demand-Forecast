// import React from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   CartesianGrid,
//   Cell
// } from "recharts";

// function CustomTooltip({ active, payload, label }) {
//   if (!active || !payload?.length) return null;
//   const val = payload[0]?.value;
//   return (
//     <div style={{
//       background: "#fff",
//       color: "#1A1A18",
//       border: "1px solid #E2E0DA",
//       borderRadius: 6,
//       padding: "8px 12px",
//       fontSize: 12,
//       lineHeight: 1.6,
//       boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
//     }}>
//       <div style={{ fontWeight: 600, marginBottom: 2 }}>{label}</div>
//       <div>
//         Total Sales:{" "}
//         <strong style={{ color: "#E8593C" }}>
//           {val?.toLocaleString()}
//         </strong>
//       </div>
//     </div>
//   );
// }

// export default function TopCitiesChart({ data }) {
//   if (!data || !data.length) {
//     return (
//       <div style={{ padding: "32px 0", textAlign: "center", color: "#9B9A95", fontSize: 13 }}>
//         No city data available for the selected SKU.
//       </div>
//     );
//   }

//   // Find max value to give some padding to the right axis if needed
//   const maxVal = Math.max(...data.map(d => d.sales));

//   return (
//     <div style={{ width: "100%" }}>
//       <ResponsiveContainer width="100%" height={320}>
//         <BarChart
//           data={data}
//           layout="vertical"
//           margin={{ top: 16, right: 24, left: 24, bottom: 0 }}
//         >
//           <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DA" horizontal={true} vertical={false} />
//           <XAxis
//             type="number"
//             tick={{ fontSize: 11, fill: "#9B9A95" }}
//             axisLine={false}
//             tickLine={false}
//             domain={[0, Math.ceil(maxVal * 1.1)]}
//             tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
//           />
//           <YAxis
//             type="category"
//             dataKey="city"
//             tick={{ fontSize: 11, fill: "#1A1A18", fontWeight: 500 }}
//             axisLine={false}
//             tickLine={false}
//             width={80}
//           />
//           <Tooltip cursor={{ fill: "rgba(232,89,60,0.04)" }} content={<CustomTooltip />} />
//           <Bar dataKey="sales" radius={[0, 4, 4, 0]} barSize={20}>
//             {data.map((entry, index) => (
//               <Cell key={`cell-${index}`} fill={index === 0 ? "#E8593C" : "#4A90D9"} />
//             ))}
//           </Bar>
//         </BarChart>
//       </ResponsiveContainer>
//     </div>
//   );
// }
