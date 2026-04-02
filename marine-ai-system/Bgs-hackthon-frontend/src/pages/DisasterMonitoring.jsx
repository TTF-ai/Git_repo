import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function DisasterMonitoring() {
  const { showToast } = useApp();
  const [zoom, setZoom] = useState(100);
  const [animatingBars, setAnimatingBars] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatingBars(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 20, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 20, 50));

  return (
    <div className="px-8 py-10 pb-12 min-h-[calc(100vh-4rem)] relative overflow-hidden bg-surface">
      <div className="max-w-[1600px] mx-auto relative z-10">
        {/* Page Header / Impact Statement */}
        <div className="mb-10 flex flex-wrap justify-between items-end gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">Live Monitoring Session</span>
            <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">Active Incident: North Pacific Spill</h1>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-error-container text-on-error-container rounded-full text-xs font-bold shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-error"></span>
              </span>
              CRITICAL THREAT LEVEL
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-12 gap-8">
          {/* Left/Center: Interactive Map View */}
          <div className="col-span-12 lg:col-span-8 space-y-8">
            <div className="relative rounded-[2rem] overflow-hidden shadow-sm aspect-video bg-surface-container group">
              <div 
                className="w-full h-full transition-transform duration-500 ease-in-out" 
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <img alt="Top-down satellite view" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC1ua2DcEGIgzRun236BE-D_TIMwCWOEalYNoFieLdGV3BmFpxKLVy8nJZ0hgkdaDjxiFdVqGwcoDLUfxR36MmDD-8if92M0FCV-LInfThDq-NaP25yEQBJy7TcseP3QEtnrO2Dpety_NHI09uHROqixMioZkzy1AhPEF9cIa5jcQ0gVbL8C0QwW4nrmxmFnpThJu56FSNCEgE024x0JvDiSxPuKnoGkfQyGps9RrD20xD8A82LfiaHWzW9zDQKE3lKbA9hKoPHEg" />
              </div>
              
              {/* Map Overlay UI */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
              
              {/* Floating Controls */}
              <div className="absolute top-6 left-6 flex flex-col gap-2">
                <div className="glass-card p-2 rounded-xl flex flex-col gap-2 shadow-lg bg-white/20 backdrop-blur-md">
                  <button onClick={handleZoomIn} className="p-2 hover:bg-white/30 rounded-lg transition-colors active:scale-95"><span className="material-symbols-outlined text-white">add</span></button>
                  <button onClick={handleZoomOut} className="p-2 hover:bg-white/30 rounded-lg transition-colors active:scale-95"><span className="material-symbols-outlined text-white">remove</span></button>
                  <div className="h-px bg-white/30 mx-2"></div>
                  <button className="p-2 hover:bg-white/30 rounded-lg transition-colors text-white active:scale-95"><span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>layers</span></button>
                </div>
              </div>
              
              {/* Prediction Visualization Labels */}
              <div className="absolute top-6 right-6 glass-card px-4 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 dark:border-slate-800/20">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-error"></span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Current Spill</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-tertiary-container"></span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">24h Projection</span>
                  </div>
                </div>
              </div>
              
              {/* Active Spill Marker */}
              <div className={`absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-transform duration-500`} style={{ transform: `scale(${zoom / 100})` }}>
                <div className="relative">
                  <div className="absolute inset-0 scale-[3] bg-error/20 rounded-full animate-pulse pointer-events-none"></div>
                  <div className="absolute inset-0 scale-[1.5] border-2 border-error/50 rounded-full pointer-events-none"></div>
                  <button 
                    className="relative bg-error text-white p-2 rounded-full shadow-2xl hover:scale-110 transition-transform cursor-pointer" 
                    onClick={() => showToast("Flow rate: 420 barrels/hour. Coords: 35.214 N, 142.338 W", "info")}
                  >
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Bottom Panel: Data Source & AI */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-primary/10 rounded-2xl">
                    <span className="material-symbols-outlined text-primary">satellite_alt</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-on-surface">System Feed Status</h3>
                    <p className="text-sm text-slate-500">Live Telemetry Streams</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-sm text-teal-600">check_circle</span>
                      <span className="text-sm font-medium text-on-surface">Sentinel-2 Satellite</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-teal-700 bg-teal-100 dark:bg-teal-900/30 px-2 py-1 rounded">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-sm text-tertiary">near_me</span>
                      <span className="text-sm font-medium text-on-surface">Drone Fleet Cluster 04</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-tertiary bg-tertiary-fixed px-2 py-1 rounded">On-Route</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-primary p-8 rounded-[2rem] shadow-xl relative overflow-hidden group hover:shadow-2xl transition-all cursor-pointer" onClick={() => showToast("Opening complete narrative analysis report...", "info")}>
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <span className="material-symbols-outlined text-9xl">psychology</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2 relative z-10">AI Critical Insights</h3>
                <p className="text-primary-fixed leading-relaxed text-sm relative z-10 mb-6">
                  Immediate containment required in Sector 7C. Our predictive models suggest a 84% probability of spill ingress into the Coral Sanctuary within 14 hours if current wind vectors persist.
                </p>
                <div className="text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 group-hover:translate-x-2 transition-transform w-fit relative z-10">
                  View Full Narrative Analysis <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Panel: Monitoring Stats */}
          <div className="col-span-12 lg:col-span-4 space-y-8">
            {/* Active Emergency Card */}
            <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm border border-outline-variant/10 relative overflow-hidden">
              <div className="absolute -inset-1 bg-gradient-to-r from-error/5 to-transparent rounded-[2rem] opacity-50 pointer-events-none"></div>
              
              <div className="mb-8 relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-bold tracking-tight text-on-surface">Oil Spill - Sector 7C</h3>
                  <button className="text-slate-400 hover:text-slate-600 transition-colors"><span className="material-symbols-outlined">more_vert</span></button>
                </div>
                <p className="text-sm text-error font-medium flex items-center gap-1">
                   <span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse"></span>
                   Detected: 04:12 UTC (2h 14m ago)
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                <div className="p-5 bg-surface-container-low rounded-3xl">
                  <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-400 mb-1">Estimated Vol.</p>
                  <p className="text-xl font-extrabold text-teal-800 dark:text-teal-400">4,200 BBL</p>
                </div>
                <div className="p-5 bg-surface-container-low rounded-3xl">
                  <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-400 mb-1">Spread Rate</p>
                  <p className="text-xl font-extrabold text-tertiary">0.8 kn/h</p>
                </div>
              </div>
              
              <div className="space-y-6 relative z-10 text-on-surface">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase text-slate-500 px-1">
                    <span>Incident Coordinates</span>
                    <span className="text-primary cursor-pointer hover:underline" onClick={() => showToast("Opening location history...", "info")}>View History</span>
                  </div>
                  <div className="p-4 bg-slate-900 rounded-2xl flex items-center justify-between">
                    <code className="text-teal-400 text-sm font-mono">35.214 N, 142.338 W</code>
                    <button 
                      onClick={() => {navigator.clipboard.writeText("35.214 N, 142.338 W"); showToast("Copied to clipboard", "success")}} 
                      className="text-slate-500 hover:text-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">content_copy</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Risk Analysis */}
            <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-on-surface">Zone Risk Analysis</h3>
                <span className="material-symbols-outlined text-slate-300">assessment</span>
              </div>
              <div className="space-y-5">
                <div className="group cursor-pointer">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-on-surface">Coral Sanctuary Alpha</span>
                    <span className="text-xs font-extrabold text-error">12h to impact</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-error rounded-full transition-all duration-1000 ease-out" style={{ width: animatingBars ? '85%' : '0%' }}></div>
                  </div>
                  <p className="text-[11px] mt-2 text-slate-500 leading-tight">High vulnerability ecosystem. Emergency mitigation recommended.</p>
                </div>
                <div className="group cursor-pointer">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-on-surface">Commercial Zone B-4</span>
                    <span className="text-xs font-extrabold text-tertiary">26h to impact</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-tertiary-container rounded-full transition-all duration-1000 ease-out delay-150" style={{ width: animatingBars ? '45%' : '0%' }}></div>
                  </div>
                  <p className="text-[11px] mt-2 text-slate-500 leading-tight">Shipping lane interference expected. Redirecting cargo vessels.</p>
                </div>
                <div className="group cursor-pointer">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-on-surface">Northern Mangroves</span>
                    <span className="text-xs font-extrabold text-teal-600 dark:text-teal-400">48h+ Projection</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full transition-all duration-1000 ease-out delay-300" style={{ width: animatingBars ? '15%' : '0%' }}></div>
                  </div>
                  <p className="text-[11px] mt-2 text-slate-500 leading-tight">Monitoring for coastal secondary seepage.</p>
                </div>
              </div>
              
              <button 
                onClick={() => showToast("Propagation map is being generated...", "info")}
                className="w-full mt-10 py-4 border-2 border-dashed border-outline-variant rounded-2xl text-slate-500 font-bold text-xs uppercase tracking-widest hover:border-primary hover:text-primary transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                View Detailed Propagation Map
              </button>
            </div>
            
            {/* Resource Shortcut */}
            <div 
              onClick={() => showToast("Vessel status: 3 Skimmers ready for dispatch.", "success")}
              className="p-6 bg-secondary-container rounded-[2rem] flex items-center gap-5 cursor-pointer hover:opacity-90 transition-opacity active:scale-[0.98]"
            >
              <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm">
                <span className="material-symbols-outlined text-secondary dark:text-secondary-fixed" style={{ fontVariationSettings: "'FILL' 1" }}>boat_bus</span>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-on-secondary-container">Vessel Deployment</h4>
                <p className="text-[11px] text-on-secondary-container opacity-70">3 Skimmers stationed nearby</p>
              </div>
              <span className="material-symbols-outlined text-secondary">chevron_right</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
