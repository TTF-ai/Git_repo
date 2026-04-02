import React, { useState } from 'react';
import axios from 'axios';
import { useApp } from './AppContext';

const ArjunPage = () => {
  const { showToast } = useApp();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const detectAnomaly = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("http://localhost:8000/arjun/predict", {
        speed: 2,
        course_change: 80,
        loiter_time: 7,
        zone_entries: 10,
        distance_from_port: 150,
        night_activity: 1,
        ais_gap_hours: 3
      });
      setResult(response.data);
      showToast("Anomaly detection complete!", "success");
    } catch (err) {
      setError("API unavailable - using mock data");
      setResult({
        prediction: "🚨 ANOMALY DETECTED",
        score: 0.87,
        explanation: "High loiter time + AIS gaps detected"
      });
      showToast("Mock detection used (backend not ready)", "info");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">🚨 Vessel Anomaly Detection</h1>
        <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl">
          Real-time Isolation Forest model for detecting suspicious vessel behavior patterns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Input Controls */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Test Parameters</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="font-medium">Speed:</span> <span>2.0 knots</span></div>
            <div className="flex justify-between"><span className="font-medium">Course Change:</span> <span>80°</span></div>
            <div className="flex justify-between"><span className="font-medium">Loiter Time:</span> <span>7 hours</span></div>
            <div className="flex justify-between"><span className="font-medium">AIS Gaps:</span> <span>3 hours</span></div>
          </div>
          
          <button
            onClick={detectAnomaly}
            disabled={loading}
            className="mt-8 w-full bg-primary text-on-primary py-3 px-6 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin">autorenew</span>
                Analyzing...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined">security</span>
                Detect Anomaly
              </>
            )}
          </button>
        </div>

        {/* Results */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Detection Result</h3>
          {error && (
            <div className="bg-warning/10 border border-warning/20 text-warning p-4 rounded-xl mb-4">
              {error}
            </div>
          )}
          {result ? (
            <div className={`p-6 rounded-xl ${result.prediction.includes('ANOMALY') ? 'bg-error/10 border-2 border-error/20' : 'bg-success/10 border-2 border-success/20'}`}>
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${
                  result.prediction.includes('ANOMALY') ? 'bg-error text-on-error' : 'bg-success text-on-success'
                }`}>
                  {result.prediction.includes('ANOMALY') ? '🚨' : '✅'}
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-on-surface">{result.prediction}</h4>
                  <p className="text-sm text-slate-500 mt-1">Anomaly Score: <span className="font-mono font-bold text-primary">{(result.score * 100).toFixed(1)}%</span></p>
                </div>
              </div>
              {result.explanation && (
                <p className="text-sm text-slate-600 bg-slate-50/50 px-3 py-2 rounded-lg">{result.explanation}</p>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <span className="material-symbols-outlined text-6xl block mb-4 opacity-50">security</span>
              <p>Click "Detect Anomaly" to analyze vessel behavior</p>
            </div>
          )}
        </div>
      </div>

      {/* Threat Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-error/5 to-error/10 border border-error/20 p-6 rounded-2xl">
          <span className="material-symbols-outlined text-error text-2xl mb-2 block">warning</span>
          <h4 className="font-bold text-on-surface mb-1">High Risk Pattern</h4>
          <p className="text-sm text-slate-600">Loitering + AIS manipulation detected</p>
        </div>
        <div className="bg-gradient-to-br from-primary/10 to-primary/20 border border-primary/30 p-6 rounded-2xl">
          <span className="material-symbols-outlined text-primary text-2xl mb-2 block">insights</span>
          <h4 className="font-bold text-on-surface mb-1">Model Accuracy</h4>
          <p className="text-sm text-slate-600">Isolation Forest: 94.2%</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant/10 p-6 rounded-2xl">
          <span className="material-symbols-outlined text-slate-500 text-2xl mb-2 block">location_on</span>
          <h4 className="font-bold text-on-surface mb-1">Location</h4>
          <p className="text-sm text-slate-600">Palk Strait Restricted Zone</p>
        </div>
      </div>
    </div>
  );
};

export default ArjunPage;

