"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function PredictionForm({ onPredict }) {
  const [features, setFeatures] = useState({
    magnitude: "",
    fatalities: "",
    economicLoss: "",
    location: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFeatures({ ...features, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: Object.values(features).map(Number) }),
      });
      const data = await res.json();
      onPredict(features, data.prediction);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-xl border border-purple-300/30 rounded-2xl p-6 shadow-2xl"
    >
      <h3 className="text-2xl font-semibold mb-4">Enter Disaster Parameters</h3>
      <div className="grid grid-cols-2 gap-4">
        {Object.keys(features).map((key) => (
          <input
            key={key}
            type={key === "location" ? "text" : "number"}
            name={key}
            placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
            value={features[key]}
            onChange={handleChange}
            className="p-3 rounded-xl text-black focus:ring-4 ring-purple-400 outline-none"
          />
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full mt-6 py-3 bg-gradient-to-r from-fuchsia-600 to-indigo-600 rounded-xl hover:scale-105 transition-all shadow-lg font-semibold"
      >
        {loading ? "Analyzing..." : "Predict Impact"}
      </button>
    </motion.div>
  );
}
