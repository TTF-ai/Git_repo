import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const mockRegionData = {
  'Global': { alerts: 124, quality: 82, vessels: 1560, species: '2.4k', trend: '+12%', text: 'Global ocean health remains stable but requires monitoring in tropical sectors.' },
  'Pacific Ocean': { alerts: 42, quality: 78, vessels: 640, species: '1.8k', trend: '-4%', text: 'Active thermal stress detected in the North Pacific. Fisheries impact high.' },
  'Atlantic Ocean': { alerts: 31, quality: 85, vessels: 420, species: '1.2k', trend: '+5%', text: 'Atlantic currents currently within normal variance. Coral recovery in progress.' },
  'Indian Ocean': { alerts: 28, quality: 81, vessels: 310, species: '0.9k', trend: '+2%', text: 'Monsoon patterns impacting sensor deployment in the Southern Indian sector.' },
  'Arctic Ocean': { alerts: 15, quality: 92, vessels: 90, species: '0.4k', trend: '-8%', text: 'Ice shelf degradation accelerating. Salinity levels dropping in Sector 1A.' }
};

export default function AnalyticsDashboard() {
  const { showToast } = useApp();
  const [region, setRegion] = useState('Global');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const data = mockRegionData[region];

  const handleExport = () => {
    showToast(`Exporting dataset for ${region} (${dateRange})...`, "success");
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      {/* Filters Header */}
      <div className="mb-10 flex flex-wrap justify-between items-end gap-6 bg-surface-container-lowest p-6 rounded-[2rem] border border-outline-variant/10 shadow-sm">
        <div className="flex gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Region</label>
            <select 
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="block w-48 bg-surface-container border-none rounded-xl text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary py-3 px-4">
              {Object.keys(mockRegionData).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Date Range</label>
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="block w-48 bg-surface-container border-none rounded-xl text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary py-3 px-4">
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Year to Date</option>
            </select>
          </div>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-container transition-all active:scale-95">
          <span className="material-symbols-outlined text-[20px]">download</span>
          Export Report
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/10 shadow-sm transition-all hover:translate-y-[-4px]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900/30 text-teal-600 rounded-2xl">
              <span className="material-symbols-outlined">notification_important</span>
            </div>
            <span className="text-[10px] font-bold text-error bg-error-container/20 px-2 py-1 rounded">High Priority</span>
          </div>
          <h3 className="text-3xl font-extrabold text-on-surface">{data.alerts}</h3>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Active Alerts</p>
        </div>
        <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/10 shadow-sm transition-all hover:translate-y-[-4px]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl">
              <span className="material-symbols-outlined">waves</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-teal-600">
               <span className="material-symbols-outlined text-sm">trending_up</span> {data.trend}
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-on-surface">{data.quality}%</h3>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Water Quality</p>
        </div>
        <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/10 shadow-sm transition-all hover:translate-y-[-4px]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-tertiary/10 text-tertiary rounded-2xl">
              <span className="material-symbols-outlined">sailing</span>
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-on-surface">{data.vessels}</h3>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Vessel Activity</p>
        </div>
        <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/10 shadow-sm transition-all hover:translate-y-[-4px]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl">
              <span className="material-symbols-outlined">set_meal</span>
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-on-surface">{data.species}</h3>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Biodiversity Index</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Intelligence Summary */}
        <div className="lg:col-span-1 bg-primary text-white p-10 rounded-[3rem] shadow-xl relative overflow-hidden flex flex-col justify-between">
           <div className="absolute top-0 right-0 p-10 opacity-10">
              <span className="material-symbols-outlined text-9xl">auto_awesome</span>
           </div>
           <div className="relative z-10">
             <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary-fixed">psychology</span>
                <span className="text-xs font-bold uppercase tracking-widest text-primary-fixed">AI Intelligence Summary</span>
             </div>
             <h2 className="text-3xl font-extrabold leading-tight mb-6">Ocean conditions in the {region} are {data.trend.startsWith('+') ? 'Improving' : 'Shifting'}.</h2>
             <p className="text-primary-fixed leading-relaxed font-medium">
               {data.text}
             </p>
           </div>
           <div className="mt-10 pt-10 border-t border-primary-container relative z-10">
              <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:opacity-80 transition-opacity">
                Explore Full Analysis <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
           </div>
        </div>

        {/* Chart Area */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-[3rem] p-10 border border-outline-variant/10 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-10">
            <div>
              <h3 className="text-xl font-bold text-on-surface">Compliance Trends</h3>
              <p className="text-sm text-slate-500">Illegal fishing instances vs. Patrol hours</p>
            </div>
            <div className="flex gap-4">
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-primary"></span>
                 <span className="text-[10px] font-bold uppercase text-slate-400">Patrols</span>
               </div>
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-tertiary"></span>
                 <span className="text-[10px] font-bold uppercase text-slate-400">Incidents</span>
               </div>
            </div>
          </div>
          
          <div className="flex-1 flex items-end gap-3 min-h-[250px]">
            {/* Simulated Bar Chart */}
            {[40, 70, 45, 90, 65, 80, 50, 95, 75, 60, 85, 55].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full flex items-end gap-1 h-full">
                   <div 
                      className="flex-1 bg-primary/20 group-hover:bg-primary transition-all rounded-t-lg" 
                      style={{ height: `${val}%` }}
                   ></div>
                   <div 
                      className="flex-1 bg-tertiary/20 group-hover:bg-tertiary transition-all rounded-t-lg" 
                      style={{ height: `${val * 0.4}%` }}
                   ></div>
                </div>
                <span className="text-[8px] font-bold text-slate-400">M{i+1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
