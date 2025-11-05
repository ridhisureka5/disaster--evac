"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function ImpactChart({ history }) {
  // ✅ Ensure only numeric and valid data is passed to the chart
  const chartData = history
    .map((item, index) => ({
      name: index + 1,
      impact: Number(item.output) || 0, // fallback to 0 if NaN or invalid
    }))
    .filter((d) => !isNaN(d.impact)); // remove any NaN data points

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-purple-400/30 h-[350px]">
      <h2 className="text-xl font-semibold mb-4 text-purple-300">📊 Predicted Impact Over Time</h2>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="name" stroke="#ccc" />
          <YAxis stroke="#ccc" />
          <Tooltip contentStyle={{ backgroundColor: "#1b1440", border: "1px solid #444" }} />
          <Line
            type="monotone"
            dataKey="impact"
            stroke="#8b5cf6"
            strokeWidth={3}
            dot={{ fill: "#facc15", r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
