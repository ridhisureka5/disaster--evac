"use client";
import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import PredictionForm from "@/components/PredictionForm";
import ImpactChart from "@/components/Impactchart";
import { Zap, Activity, Globe, CheckCircle, XCircle, Database, Cpu } from "lucide-react"; // Importing useful icons

// Helper function to map prediction score to a risk label and color
const getRiskLevel = (prediction) => {
  if (prediction === null) return { label: "N/A", color: "text-gray-400" };
  const score = Number(prediction);
  if (score >= 80) return { label: "CATASTROPHIC", color: "text-red-400", bg: "bg-red-900/40", icon: <Zap className="w-10 h-10 text-red-400" /> };
  if (score >= 50) return { label: "SEVERE", color: "text-yellow-400", bg: "bg-yellow-900/40", icon: <Activity className="w-10 h-10 text-yellow-400" /> };
  if (score > 0) return { label: "MODERATE", color: "text-green-400", bg: "bg-green-900/40", icon: <Activity className="w-10 h-10 text-green-400" /> };
  return { label: "LOW/NEGLIGIBLE", color: "text-cyan-400", bg: "bg-cyan-900/40", icon: <CheckCircle className="w-10 h-10 text-cyan-400" /> };
};

// Component for the Prediction Result Card
const PredictionCard = ({ prediction }) => {
    const risk = useMemo(() => getRiskLevel(prediction), [prediction]);

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex flex-col items-center justify-center p-8 rounded-3xl shadow-2xl max-w-full text-center h-full transition-all duration-500 ${risk.bg} border border-white/20`}
        >
            <h3 className="text-3xl font-bold mb-4 text-white/80 flex items-center">
                <Zap className="w-6 h-6 mr-2" /> Predicted Disaster Risk
            </h3>
            <div className="flex items-center space-x-4">
                {risk.icon}
                <p className={`text-6xl font-extrabold ${risk.color}`}>
                    {prediction ? Number(prediction).toFixed(1) : "—"}
                </p>
            </div>
            <p className={`mt-3 text-2xl font-bold ${risk.color} animate-pulse`}>
                {risk.label}
            </p>
            <p className="mt-4 text-sm text-gray-300">
                (Impact Score out of 100 based on AI Model)
            </p>
        </motion.div>
    );
};

// Component for the System Status Card
const SystemStatusCard = ({ systemStatus, modelMeta }) => {
    const isBackendUp = systemStatus.includes("✅");
    const isModelLoaded = modelMeta?.status === "loaded";

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-6 shadow-xl h-full"
        >
            <h3 className="text-2xl font-semibold mb-4 text-purple-300 flex items-center"><Cpu className="w-5 h-5 mr-2" /> System Health Check</h3>
            <div className="space-y-3">
                {/* Backend Status */}
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-gray-300 flex items-center"><Database className="w-4 h-4 mr-2" /> API Backend</span>
                    <span className={`font-bold ${isBackendUp ? 'text-green-400' : 'text-red-400'}`}>{systemStatus}</span>
                </div>
                {/* Model Status */}
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-gray-300 flex items-center"><Cpu className="w-4 h-4 mr-2" /> ML Model</span>
                    <span className={`font-bold ${isModelLoaded ? 'text-green-400' : 'text-red-400'}`}>
                        {modelMeta?.status === "loaded" ? `✅ ${modelMeta.type.split('.').pop()}` : `❌ ${modelMeta?.status || 'Unknown'}`}
                    </span>
                </div>
            </div>
        </motion.div>
    );
};


// Main Page Component
export default function Page() {
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [systemStatus, setSystemStatus] = useState("Checking backend...");
  const [modelMeta, setModelMeta] = useState(null);

  // 🔗 Backend health and model meta check
  useEffect(() => {
    // Health Check
    fetch("http://localhost:8000/")
      .then((res) => res.json())
      .then(() => setSystemStatus("✅ Backend Connected"))
      .catch(() => setSystemStatus("❌ Backend Offline"));

    // Model Meta Check
    fetch("http://localhost:8000/api/meta")
      .then((res) => res.json())
      .then(setModelMeta)
      .catch((err) => console.error("Could not fetch model meta:", err));
  }, []);

  const handlePrediction = (data, pred) => {
    setPrediction(pred);
    setHistory((prev) => [{ input: data, output: pred }, ...prev]);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#050316] via-[#1b1440] to-[#30175a] text-white flex flex-col items-center p-8 space-y-10">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-6xl font-extrabold tracking-wide bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
          🌍 Disaster Intelligence Platform
        </h1>
        <p className="mt-3 text-gray-300 text-xl">
          Predict • Monitor • Visualize — A Unified Dashboard
        </p>
      </motion.header>

      {/* Main Grid: Prediction Panel, Result, and Status */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-7xl">
        {/* Column 1 — Prediction Form */}
        <div className="lg:col-span-1">
            <PredictionForm onPredict={handlePrediction} />
        </div>

        {/* Column 2 & 3 — Prediction Result Card */}
        <div className="lg:col-span-2">
            <PredictionCard prediction={prediction} />
        </div>
      </section>

      {/* Secondary Grid: Charts, History, Map, System Status */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-7xl mt-0">
        {/* Impact Chart (col-span-2 for prominence) */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-2 bg-white/10 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-6 shadow-xl hover:shadow-purple-800/30 transition-all"
        >
            <h2 className="text-2xl font-semibold mb-4 text-purple-300">Impact Visualization (Time Series)</h2>
            <ImpactChart history={history} />
        </motion.div>
        
        {/* System Status Card (New) */}
        <SystemStatusCard systemStatus={systemStatus} modelMeta={modelMeta} />

        {/* Prediction History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 rounded-3xl p-6 backdrop-blur-lg border border-purple-500/20 shadow-xl"
        >
          <h3 className="text-2xl font-semibold mb-4 text-purple-300 flex items-center"><Database className="w-5 h-5 mr-2" /> Prediction History</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/40">
            {history.length === 0 ? (
              <p className="text-gray-400 italic">No predictions yet. Enter parameters to start.</p>
            ) : (
              history.map((h, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-white/5 p-3 rounded-xl text-sm border border-purple-500/10"
                >
                  <span className="text-gray-300">Input ({i + 1}): <span className="text-xs italic">{h.input.location}</span></span>
                  <span className="font-bold text-yellow-400">{Number(h.output).toFixed(1)}</span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Live Map Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-2 bg-white/10 rounded-3xl p-6 backdrop-blur-lg border border-purple-500/20 shadow-xl"
        >
          <h3 className="text-2xl font-semibold mb-4 text-purple-300 flex items-center"><Globe className="w-5 h-5 mr-2" /> Global Disaster Map</h3>
          <div className="h-60 flex items-center justify-center bg-black/20 rounded-2xl border border-purple-500/10">
            <p className="text-gray-400 italic">🗺️ Live Map Integration (e.g., Leaflet/Mapbox) - Coming Soon</p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="mt-10 text-gray-500 text-sm text-center border-t border-white/10 pt-6 w-full max-w-4xl">
        <p>
          Built for <span className="text-purple-400 font-semibold">Hackathons</span> • FastAPI × Next.js × Tailwind × AI
        </p>
      </footer>
    </main>
  );
}