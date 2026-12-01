"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function ImpactChart({ history }) {
  const chartData = history
    .slice()
    .reverse()
    .map((item, index) => ({
      name: index + 1,
      impact: Number(item.output) || 0,
    }))
    .filter((data) => !Number.isNaN(data.impact));

  return (
    <div className="h-[260px]">
      {chartData.length === 0 ? (
        <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/[0.08] text-sm text-slate-500">
          Predictions will appear here
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.12)" />
            <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111425",
                border: "1px solid rgba(148,163,184,.15)",
                borderRadius: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="impact"
              stroke="#2dd4bf"
              strokeWidth={3}
              dot={{ fill: "#99f6e4", r: 4 }}
              activeDot={{ r: 6, fill: "#2dd4bf" }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
