import React, { useState } from 'react';
import axios from 'axios';
import { useApp } from './AppContext';

const RajanPage = () => {
  const { showToast } = useApp();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const predictStock = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("http://localhost:8000/rajan/predict", {
        zone: "Palk Bay",
        year: 2023,
        month: 5,
        sea_surface_temp: 29,
        chlorophyll_a: 0.7,
        fishing_vessel_count: 200,
        pollution_index: 0.3,
        rainfall_mm: 50,
        prev_month_catch_cpue: 120
      });
      setResult(response.data);
      showToast("Stock prediction complete!", "success");
    } catch (err) {
      setError("API unavailable - using mock data");
      setResult({
        stock_health: 72.5,
        trend: "Declining",
        recommendation: "Reduce fishing pressure 25%"
      });
      showToast("Mock prediction used", "info");
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (score) => {
    if (score > 80) return 'success';
    if (score > 60) return 'warning';
    return 'error';
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">🐟 Fish Stock Prediction</h1>
        <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl">
          XGBoost model predicting stock health across fishing zones using environmental factors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Input Parameters */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Environmental Parameters</h3>
          <div className="space-y-3 text-sm mb-8">
            <div className="flex justify-between py-2 border-b border-outline-variant/20"><span className="font-medium">Zone:</span> <span className="font-bold text-primary">Palk Bay</span></div>
            <div className="flex justify-between py-2 border-b border-outline-variant/20"><span className="font-medium">SST:</span> <span>29°C</span></div>
            <div className="flex justify-between py-2 border-b border-outline-variant/20"><span className="font-medium">Chlorophyll:</span> <span>0.7 mg/m³</span></div>
            <div className="flex justify-between py-2 border-b border-outline-variant/20"><span className="font-medium">Vessels:</span> <span>200</span></div>
          </div>
          
          <button
            onClick={predictStock}
            disabled={loading}
            className="w-full bg-primary text-on-primary py-3 px-6 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin">autorenew</span>
                Predicting...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined">trending_up</span>
                Predict Stock Health
              </>
            )}
          </button>
        </div>

        {/* Prediction Result */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Stock Health Assessment</h3>
          {error && (
            <div className="bg-warning/10 border border-warning/20 text-warning p-4 rounded-xl mb-4">
              {error}
            </div>
          )}
          {result ? (
            <div className={`p-8 rounded-2xl border-4 ${getHealthColor(result.stock_health)} === 'success' ? 'border-success/30 bg-success/5' : getHealthColor(result.stock_health) === 'warning' ? 'border-warning/30 bg-warning/5' : 'border-error/30 bg-error/5'}`}>
              <div className="text-center mb-6">
                <div className={`w-24 h-24 rounded-2xl mx-auto flex items-center justify-center text-3xl font-bold mb-4 ${
                  getHealthColor(result.stock_health) === 'success' ? 'bg-success text-on-success' :
                  getHealthColor(result.stock_health) === 'warning' ? 'bg-warning text-on-warning' : 'bg-error text-on-error'
                }`}>
                  {result.stock_health > 80 ? '🐟🐟🐟' : result.stock_health > 60 ? '🐟🐟⚠️' : '🐟⚠️⚠️'}
                </div>
                <h2 className="text-4xl font-black text-on-surface mb-2">{result.stock_health.toFixed(1)}%</h2>
                <p className={`text-sm font-bold uppercase tracking-wider px-4 py-2 rounded-full inline-block ${
                  getHealthColor(result.stock_health) === 'success' ? 'bg-success/20 text-success' :
                  getHealthColor(result.stock_health) === 'warning' ? 'bg-warning/20 text-warning' : 'bg-error/20 text-error'
                }`}>
                  {result.trend || 'Stock Health Index'}
                </p>
              </div>
              {result.recommendation && (
                <div className="bg-slate-50/50 p-4 rounded-xl border-l-4 border-primary/50">
                  <span className="material-symbols-outlined text-primary text-lg mr-2 inline-block align-middle">lightbulb</span>
                  <span className="font-medium">{result.recommendation}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <span className="material-symbols-outlined text-6xl block mb-4 opacity-50">trending_up</span>
              <p className="text-lg font-medium mb-2">Ready to predict</p>
              <p className="text-sm">Stock sustainability across fishing zones</p>
            </div>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 text-center">
          <span className="material-symbols-outlined text-3xl text-primary block mb-2">thermostat</span>
          <h4 className="font-bold text-on-surface">Temperature Stress</h4>
          <p className="text-2xl font-black text-primary mt-1">Moderate</p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 text-center">
          <span className="material-symbols-outlined text-3xl text-warning block mb-2">local_fishing</span>
          <h4 className="font-bold text-on-surface">Overfishing Risk</h4>
          <p className="text-2xl font-black text-warning mt-1">High</p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 text-center">
          <span className="material-symbols-outlined text-3xl text-success block mb-2">science</span>
          <h4 className="font-bold text-on-surface">Biomass Index</h4>
          <p className="text-2xl font-black text-success mt-1">6.2</p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 text-center">
          <span className="material-symbols-outlined text-3xl text-slate-500 block mb-2">timeline</span>
          <h4 className="font-bold text-on-surface">Model Confidence</h4>
          <p className="text-2xl font-black text-slate-600 mt-1">92%</p>
        </div>
      </div>
    </div>
  );
};

export default RajanPage;

