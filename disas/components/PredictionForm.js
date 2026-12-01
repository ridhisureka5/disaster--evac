"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Banknote, Gauge, MapPin, Sparkles } from "lucide-react";

export default function PredictionForm({ onPredict }) {
  const [features, setFeatures] = useState({
    magnitude: "",
    fatalities: "",
    economicLoss: "",
    location: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFeatures((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const values = [features.magnitude, features.fatalities, features.economicLoss];
    if (values.some((value) => value === "" || Number.isNaN(Number(value)))) {
      setError("Complete all three numeric parameters.");
      return;
    }

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: values.map(Number) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Prediction request failed");
      onPredict(features, data.prediction);
    } catch (requestError) {
      setError(requestError.message || "Could not reach the prediction API.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "magnitude", label: "Magnitude", icon: Gauge, placeholder: "7.2", suffix: "M" },
    { name: "fatalities", label: "Fatalities", icon: Activity, placeholder: "125", suffix: "people" },
    { name: "economicLoss", label: "Economic loss", icon: Banknote, placeholder: "2.5", suffix: "million" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full rounded-[28px] border border-white/[0.08] bg-[#111425]/90 p-6 shadow-2xl shadow-black/20"
    >
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-teal-300">New assessment</p>
        <h2 className="text-xl font-semibold text-white">Enter incident parameters</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map(({ name, label, icon: Icon, placeholder, suffix }) => (
          <label key={name} className="block">
            <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Icon className="h-4 w-4 text-teal-300" />
              {label}
            </span>
            <div className="relative">
              <input
                type="number"
                name={name}
                min="0"
                step="any"
                placeholder={placeholder}
                value={features[name]}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 pr-20 text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400/60 focus:ring-4 focus:ring-teal-400/10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500">{suffix}</span>
            </div>
          </label>
        ))}

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
            <MapPin className="h-4 w-4 text-teal-300" />
            Location <span className="text-slate-600">(optional)</span>
          </span>
          <input
            type="text"
            name="location"
            placeholder="City or region"
            value={features.location}
            onChange={handleChange}
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400/60 focus:ring-4 focus:ring-teal-400/10"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-3.5 font-semibold text-[#07131a] shadow-lg shadow-teal-500/10 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className={`h-4 w-4 ${loading ? "animate-pulse" : ""}`} />
          {loading ? "Analyzing incident..." : "Run prediction"}
        </button>
      </form>
    </motion.div>
  );
}
