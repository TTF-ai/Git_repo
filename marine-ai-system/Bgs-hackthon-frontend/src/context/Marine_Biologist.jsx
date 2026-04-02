import React, { useState } from 'react';
import axios from 'axios';
import { useApp } from './AppContext';

const KavithaPage = () => {
  const { showToast } = useApp();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sst, setSst] = useState(30);
  const [sstAnomaly, setSstAnomaly] = useState(1.2);
  const [dhw, setDhw] = useState(5);

  const checkBleaching = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("http://localhost:8000/kavitha/predict", {
        sst,
        sst_anomaly: sstAnomaly,
        dhw
      });
      setResult(response.data);
      showToast("Bleaching risk assessment complete!", "success");
    } catch (err) {
      setError("API unavailable - using model simulation");
      const risk = sstAnomaly > 1 && dhw > 4 ? "HIGH BLEACHING ALERT" : "LOW RISK";
      setResult({ risk });
      showToast("Risk simulation used", "info");
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevel = (risk) => risk.includes('HIGH') ? 'error' : risk.includes('MODERATE') ? 'warning' : 'success';

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">🌊 Coral Bleaching Alert</h1>
        <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl">
          Real-time thermal stress monitoring using NOAA Degree Heating Weeks (DHW) methodology.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Input Controls */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Thermal Parameters</h3>
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sea Surface Temperature (°C)</label>
              <input
                type="range"
                min="25"
                max="35"
                value={sst}
                onChange={(e) => setSst(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-sm font-mono font-bold text-primary">{sst}°C</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">SST Anomaly (°C)</label>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={sstAnomaly}
                onChange={(e) => setSstAnomaly(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-warning"
              />
              <span className="text-sm font-mono font-bold text-warning">+{sstAnomaly}°C</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Degree Heating Weeks</label>
              <input
                type="range"
                min="0"
                max="15"
                step="0.5"
                value={dhw}
                onChange={(e) => setDhw(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-error"
              />
              <span className="text-sm font-mono font-bold text-error">{dhw} DHW</span>
            </div>
          </div>
          
          <button
            onClick={checkBleaching}
            disabled={loading}
            className="w-full bg-primary text-on-primary py-4 px-6 rounded-xl font-bold text-lg uppercase tracking-wider shadow-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin !text-xl">thermodynamics</span>
                Analyzing Thermal Stress...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined !text-xl">warning</span>
                Assess Bleaching Risk
              </>
            )}
          </button>
        </div>

        {/* Risk Assessment */}
        <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10">
          <h3 className="text-xl font-bold text-on-surface mb-6">Bleaching Risk Assessment</h3>
          {error && (
            <div className="bg-warning/10 border border-warning/20 text-warning p-4 rounded-xl mb-6">
              {error}
            </div>
          )}
          {result ? (
            <div className={`p-8 rounded-3xl shadow-2xl border-4 transition-all ${
              getRiskLevel(result.risk) === 'error' ? 'border-error/40 bg-gradient-to-br from-error/10 to-error/5 shadow-error/25' :
              getRiskLevel(result.risk) === 'warning' ? 'border-warning/40 bg-gradient-to-br from-warning/10 to-warning/5 shadow-warning/25' :
              'border-success/40 bg-gradient-to-br from-success/10 to-success/5 shadow-success/25'
            }`}>
              <div className="text-center">
                <div className={`w-28 h-28 rounded-3xl mx-auto flex items-center justify-center text-4xl mb-6 shadow-2xl ${
                  getRiskLevel(result.risk) === 'error' ? 'bg-error text-on-error' :
                  getRiskLevel(result.risk) === 'warning' ? 'bg-warning text-on-warning' :
                  'bg-success text-on-success'
                }`}>
                  {getRiskLevel(result.risk) === 'error' ? '🌡️🔥' :
                   getRiskLevel(result.risk) === 'warning' ? '🌡️⚠️' : '🌡️✅'}
                </div>
                <h2 className="text-3xl md:text-4xl font-black uppercase tracking-wider mb-4 text-on-surface">{result.risk}</h2>
                <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl shadow-lg">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <span className="text-2xl font-black text-primary block">{sst}°C</span>
                      <span className="text-xs uppercase tracking-wider text-slate-600">Current SST</span>
                    </div>
                    <div>
                      <span className="text-2xl font-black text-warning block">+{sstAnomaly}°C</span>
                      <span className="text-xs uppercase tracking-wider text-slate-600">Anomaly</span>
                    </div>
                    <div>
                      <span className="text-2xl font-black text-error block">{dhw} DHW</span>
                      <span className="text-xs uppercase tracking-wider text-slate-600">Heating Weeks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
              <span className="material-symbols-outlined text-7xl block mb-6 opacity-30">thermodynamics</span>
              <p className="text-xl font-medium mb-2">Adjust thermal parameters</p>
              <p className="text-sm max-w-md mx-auto">NOAA methodology will assess bleaching mortality risk</p>
            </div>
          )}
        </div>
      </div>

      {/* Bleaching Threshold Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-12">
        <div className="bg-gradient-to-r from-success/10 to-success/5 border border-success/30 p-6 rounded-2xl order-3 lg:order-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-success text-on-success rounded-xl flex items-center justify-center text-xl font-bold">0-4</div>
            <div>
              <h4 className="font-bold text-on-surface">No Bleaching</h4>
              <p className="text-sm text-success font-medium">DHW threshold</p>
            </div>
          </div>
          <p className="text-sm text-slate-600">Corals remain unaffected</p>
        </div>
        <div className="bg-gradient-to-r from-warning/20 to-warning/10 border border-warning/30 p-6 rounded-2xl order-2 lg:order-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-warning text-on-warning rounded-xl flex items-center justify-center text-xl font-bold">4-8</div>
            <div>
              <h4 className="font-bold text-on-surface">Caution</h4>
              <p className="text-sm text-warning font-medium">Significant stress</p>
            </div>
          </div>
          <p className="text-sm text-slate-600">50-80% coral paling expected</p>
        </div>
        <div className="bg-gradient-to-r from-error/20 to-error/10 border border-error/30 p-6 rounded-2xl order-1 lg:order-3">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-error text-on-error rounded-xl flex items-center justify-center text-xl font-bold">8+</div>
            <div>
              <h4 className="font-bold text-on-surface">Mortality</h4>
              <p className="text-sm text-error font-medium">Bleaching mortality</p>
            </div>
          </div>
          <p className="text-sm text-slate-600">80% coral mortality within 4 weeks</p>
        </div>
      </div>
    </div>
  );
};

export default KavithaPage;

