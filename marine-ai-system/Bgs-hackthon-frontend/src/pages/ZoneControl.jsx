import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function ZoneControl() {
  const { showToast } = useApp();
  const [zoneName, setZoneName] = useState('');
  const [zoneType, setZoneType] = useState('Restricted Access');
  const [activeTool, setActiveTool] = useState('Point');

  const handleSave = async () => {
    if (!zoneName) {
      showToast("Please enter a Zone Name before saving.", "error");
      return;
    }
    
    showToast(`Analyzing zone coordinates...`, "info");
    
    try {
      // Connecting Interface dynamically to backend API
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
           lat: 24.5501, 
           lng: -81.7800 
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showToast(`Zone "${zoneName}" saved! AI Model Prediction: ${data.status}`, "success");
        setZoneName('');
      } else {
        showToast(`Error analyzing zone: ${data.detail || 'Unknown Server Error'}`, "error");
      }
    } catch (err) {
      showToast(`Network error: Failed to connect to backend prediction model.`, "error");
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden h-full bg-surface">
      {/* Left Side: Interactive Map */}
      <section className="flex-1 relative bg-surface-container overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img alt="Satellite view of ocean coastal area" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9Gr6M-Vv7nVq0vzKiO6TeVSwn1ddVLPsqY64xW_i3ulytL7kXQ4XwzMV8et88TrfL07RRzVhCTUPZcFCVPdG-byZBu6CLQETQKjDJM-rnap284kYfYn014d-OCNmKJga2axsgVczI-Wezsv-gcEBFl_WKsunlEt2kT0vF44WkXAgsrNhPOsPpgPuQEul9rTZ13jMZXGZ01Xbcc_dCpcgChgXcCDampg1BUAyQwdDLFLlyGArK3A8ckEymwykZqQ70_OT7_kk1Lw" />
          {/* Fake Map Overlays */}
          <div className="absolute inset-0 pointer-events-none">
            {/* No-Fishing Zone (Red) */}
            <div className="absolute top-1/4 left-1/4 w-48 h-64 bg-error/20 border-2 border-error/50 rounded-lg flex items-center justify-center backdrop-blur-[2px]">
              <span className="bg-error text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tighter">No-Fishing Zone</span>
            </div>
            {/* Conditional Mock Drawing Overlay */}
            {zoneName && (
               <div className="absolute bottom-1/3 right-1/3 w-80 h-40 bg-primary/20 border-2 border-dashed border-primary/80 rounded-[2rem] flex items-center justify-center backdrop-blur-[2px] rotate-12 animate-pulse">
                <span className="bg-primary text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tighter">Drafting: {zoneName}</span>
              </div>
            )}
            {!zoneName && (
              <div className="absolute bottom-1/3 right-1/3 w-80 h-40 bg-teal-500/20 border-2 border-teal-500/50 rounded-[2rem] flex items-center justify-center backdrop-blur-[2px] rotate-12">
                <span className="bg-teal-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tighter">Restricted Research</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Floating Map Controls */}
        <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
          <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-1 rounded-xl shadow-lg border border-white/40 dark:border-slate-800/40 flex flex-col">
            <button className="p-2 hover:bg-white/50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300">
              <span className="material-symbols-outlined">add</span>
            </button>
            <button className="p-2 hover:bg-white/50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300 border-t border-slate-200/50 dark:border-slate-800/50">
              <span className="material-symbols-outlined">remove</span>
            </button>
          </div>
          <button className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-3 rounded-xl shadow-lg border border-white/40 dark:border-slate-800/40 text-slate-700 dark:text-slate-300 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">my_location</span>
          </button>
        </div>
        
        <div className="absolute bottom-6 left-6 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/40 dark:border-slate-800/40 min-w-[200px]">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">Map Legend</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-error/50 border border-error"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">No-Fishing (Active)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-primary/50 border border-primary"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">Restricted (Pending)</span>
            </div>
          </div>
        </div>
      </section>
      
      {/* Right Side: Zone Creation Tool Panel */}
      <aside className="w-[420px] bg-surface-container-lowest flex flex-col shadow-2xl z-10 border-l border-outline-variant/30">
        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
          <header className="mb-8">
            <h2 className="text-2xl font-extrabold text-on-surface tracking-tight leading-tight">Manage Ocean Zones</h2>
            <p className="text-on-surface-variant font-medium mt-1">Create and edit protected marine areas</p>
          </header>
          
          {/* Toolset */}
          <div className="mb-10">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 block">Drawing Tools</label>
            <div className="grid grid-cols-3 gap-3">
              <button 
                onClick={() => setActiveTool('Polygon')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all shadow-sm
                ${activeTool === 'Polygon' ? 'bg-primary/10 border-2 border-primary text-primary' : 'bg-surface-container border border-outline-variant/30 text-slate-500 hover:bg-surface-container-high'}`}>
                <span className="material-symbols-outlined text-2xl">polyline</span>
                <span className="text-[10px] font-bold uppercase">Polygon</span>
              </button>
              <button 
                onClick={() => setActiveTool('Point')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all shadow-sm
                ${activeTool === 'Point' ? 'bg-primary/10 border-2 border-primary text-primary' : 'bg-surface-container border border-outline-variant/30 text-slate-500 hover:bg-surface-container-high'}`}>
                <span className="material-symbols-outlined text-2xl">location_on</span>
                <span className="text-[10px] font-bold uppercase">Point</span>
              </button>
              <button 
                onClick={() => setActiveTool('Edit')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all shadow-sm
                ${activeTool === 'Edit' ? 'bg-primary/10 border-2 border-primary text-primary' : 'bg-surface-container border border-outline-variant/30 text-slate-500 hover:bg-surface-container-high'}`}>
                <span className="material-symbols-outlined text-2xl">edit_square</span>
                <span className="text-[10px] font-bold uppercase">Edit</span>
              </button>
            </div>
          </div>
          
          {/* Form Section */}
          <div className="space-y-6">
            <div className="group">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 block transition-colors group-focus-within:text-primary" htmlFor="zone-name">Zone Name</label>
              <input 
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-outline-variant focus:ring-0 focus:border-primary py-2 px-0 font-medium text-on-surface transition-all placeholder:text-slate-400" 
                id="zone-name" 
                placeholder="e.g. North Reef Protection" 
                type="text" 
              />
            </div>
            
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 block">Zone Type</label>
              <div className="space-y-2">
                <label className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${zoneType === 'No-Fishing Zone' ? 'border-error/50 bg-error/5' : 'border-outline-variant/20 bg-surface-container hover:bg-surface-container-high'}`}>
                  <input 
                    className="text-error focus:ring-error h-4 w-4" 
                    name="zone-type" 
                    type="radio" 
                    checked={zoneType === 'No-Fishing Zone'}
                    onChange={() => setZoneType('No-Fishing Zone')}
                  />
                  <span className={`ml-3 text-sm font-semibold ${zoneType === 'No-Fishing Zone' ? 'text-error' : 'text-on-surface-variant'}`}>No-Fishing Zone</span>
                </label>
                <label className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${zoneType === 'Restricted Access' ? 'border-primary/50 bg-primary/5' : 'border-outline-variant/20 bg-surface-container hover:bg-surface-container-high'}`}>
                  <input 
                    className="text-primary focus:ring-primary h-4 w-4" 
                    name="zone-type" 
                    type="radio" 
                    checked={zoneType === 'Restricted Access'}
                    onChange={() => setZoneType('Restricted Access')}
                  />
                  <span className={`ml-3 text-sm font-semibold ${zoneType === 'Restricted Access' ? 'text-primary' : 'text-on-surface-variant'}`}>Restricted Access</span>
                </label>
                <label className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${zoneType === 'Protected Habitat' ? 'border-teal-600/50 bg-teal-500/5' : 'border-outline-variant/20 bg-surface-container hover:bg-surface-container-high'}`}>
                  <input 
                    className="text-teal-600 focus:ring-teal-600 h-4 w-4" 
                    name="zone-type" 
                    type="radio" 
                    checked={zoneType === 'Protected Habitat'}
                    onChange={() => setZoneType('Protected Habitat')}
                  />
                  <span className={`ml-3 text-sm font-semibold ${zoneType === 'Protected Habitat' ? 'text-teal-600' : 'text-on-surface-variant'}`}>Protected Habitat</span>
                </label>
              </div>
            </div>
            
            <div className="rounded-2xl bg-surface-container-low p-5 space-y-3 border border-outline-variant/20">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">Boundary Coordinates</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1 uppercase">Latitude</span>
                  <code className="text-xs font-mono font-bold text-on-surface">24.5501° N</code>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1 uppercase">Longitude</span>
                  <code className="text-xs font-mono font-bold text-on-surface">81.7800° W</code>
                </div>
              </div>
              <div className="pt-2 border-t border-outline-variant/20">
                <span className="text-[10px] text-slate-400 block mb-1 uppercase">Total Surface Area</span>
                <span className="text-sm font-bold text-on-surface">12.44 km²</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Action Footer */}
        <div className="p-8 border-t border-outline-variant/20 bg-surface-container-lowest flex flex-col gap-3">
          <button onClick={handleSave} className="w-full bg-gradient-to-br from-primary to-primary-container text-white py-4 rounded-xl font-bold tracking-tight shadow-xl shadow-primary-container/20 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
            Save Zone
          </button>
          <button 
            onClick={() => { setZoneName(''); setZoneType('Restricted Access'); }}
            className="w-full py-4 text-slate-500 font-bold tracking-tight hover:text-on-surface transition-colors">
            Cancel
          </button>
        </div>
      </aside>
    </div>
  );
}
