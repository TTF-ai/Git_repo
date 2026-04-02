import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const initialAssets = [
  { id: 'MV-PROTECTOR-1', type: 'Patrol Vessel', location: 'Sector Alpha (Zone 4)', status: 'In Transit', statusColor: 'green', isScheduled: false },
  { id: 'DRONE-WING-X7', type: 'Aerial Survey', location: 'Coastline Grid B', status: 'Scanning', statusColor: 'blue', isScheduled: false },
  { id: 'RS-DISCOVERY', type: 'Research Ship', location: 'Coral Reef Nursery', status: 'Stationary', statusColor: 'yellow', isScheduled: false },
  { id: 'DRONE-WING-X9', type: 'Aero Patrol', location: 'Base Port (Dock 2)', status: 'Awaiting', statusColor: 'slate', isScheduled: true },
  { id: 'MV-SENTINEL-3', type: 'Heavy Skimmer', location: 'Sector 7C', status: 'Deploying', statusColor: 'error', isScheduled: true },
];

export default function ResourcePlanning() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState('Active');
  const [assets, setAssets] = useState(initialAssets);

  const displayedAssets = assets.filter(a => activeTab === 'Active' ? !a.isScheduled : a.isScheduled);

  const handleManage = (assetId) => {
    showToast(`Opening management console for asset: ${assetId}`, "info");
  };

  const handleRequisition = () => {
    showToast("Requisition form opened. Available budget: 4.2M Credits.", "info");
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      <div className="mb-10 flex flex-wrap justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">Resource & Asset Planning</h1>
          <p className="text-sm font-medium text-slate-500 mt-2">Manage drone fleets, inspection vessels, and port supplies.</p>
        </div>
        <button onClick={handleRequisition} className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-container transition-colors active:scale-95 z-10">
          <span className="material-symbols-outlined text-[20px]" data-icon="add">add</span>
          Requisition Assets
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 flex flex-col justify-between group hover:border-teal-500/30 transition-colors">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Active Fleet</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-teal-700 transition-colors">{assets.filter(a=>!a.isScheduled).length + 11}</h3>
            <span className="material-symbols-outlined text-teal-600 mb-1 group-hover:scale-110 transition-transform">directions_boat</span>
          </div>
          <div className="mt-4 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
             <div className="h-full bg-teal-500 w-[60%]"></div>
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 flex flex-col justify-between group hover:border-primary/30 transition-colors">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Aero Drones</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">42</h3>
            <span className="material-symbols-outlined text-primary mb-1 group-hover:scale-110 transition-transform">flight</span>
          </div>
          <div className="mt-4 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
             <div className="h-full bg-primary w-[85%]"></div>
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 flex flex-col justify-between group hover:border-tertiary/30 transition-colors">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Personnel Deployed</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-tertiary transition-colors">105</h3>
            <span className="material-symbols-outlined text-tertiary mb-1 group-hover:scale-110 transition-transform">group</span>
          </div>
          <div className="mt-4 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
             <div className="h-full bg-tertiary-container w-[40%]"></div>
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 flex flex-col justify-between group hover:border-error/30 transition-colors">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Maintenance Queue</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-error transition-colors">3</h3>
            <span className="material-symbols-outlined text-error mb-1 group-hover:scale-110 transition-transform">build</span>
          </div>
          <p className="text-[10px] text-error font-medium mt-4 pt-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[10px]">warning</span> Required dock repair.
          </p>
        </div>
      </div>

      {/* Main interactive area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Logistics Table */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm p-6 overflow-hidden flex flex-col h-fit">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold tracking-tight">Deployment Schedule</h3>
            <div className="flex items-center gap-1 bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('Active')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md shadow-sm border transition-all ${activeTab === 'Active' ? 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-slate-100' : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}>
                Active
              </button>
              <button 
                onClick={() => setActiveTab('Scheduled')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md shadow-sm border transition-all ${activeTab === 'Scheduled' ? 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-slate-100' : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}>
                Scheduled
              </button>
            </div>
          </div>
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant/20">
                  <th className="py-4 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Asset ID</th>
                  <th className="py-4 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Type</th>
                  <th className="py-4 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Location</th>
                  <th className="py-4 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Status</th>
                  <th className="py-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10 transition-all">
                {displayedAssets.length === 0 ? (
                  <tr><td colSpan="5" className="py-10 text-center text-slate-400 font-medium">No assets in this category.</td></tr>
                ) : displayedAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-surface-container-low transition-colors group cursor-pointer" onClick={() => handleManage(asset.id)}>
                      <td className="py-4 font-mono text-sm font-bold text-slate-800 dark:text-slate-200">{asset.id}</td>
                      <td className="py-4 text-sm text-slate-600 dark:text-slate-400">{asset.type}</td>
                      <td className="py-4 text-sm text-slate-600 dark:text-slate-400">{asset.location}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 bg-${asset.statusColor}-50 dark:bg-${asset.statusColor}-900/30 text-${asset.statusColor}-700 dark:text-${asset.statusColor}-400 text-[10px] font-bold rounded tracking-wider uppercase`}>
                          {asset.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button className="text-primary opacity-0 group-hover:opacity-100 hover:underline text-xs font-bold transition-opacity">Manage</button>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Port Status View */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm p-6 h-fit relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 group-hover:opacity-5 transition-all duration-500 pointer-events-none">
             <span className="material-symbols-outlined text-9xl">gite</span>
          </div>

          <div className="flex items-center justify-between mb-6 relative z-10">
            <h3 className="text-lg font-bold tracking-tight">Base HQ Status</h3>
            <span className="material-symbols-outlined text-slate-400">gite</span>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div>
               <div className="flex justify-between items-end mb-2">
                 <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">Fuel Reserves</span>
                 <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">76%</span>
               </div>
               <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-teal-500 w-[76%] rounded-full shadow-inner animate-pulse"></div>
               </div>
            </div>

            <div>
               <div className="flex justify-between items-end mb-2">
                 <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">Dock Capacity</span>
                 <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">4/12 Slips</span>
               </div>
               <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-primary-container w-[33%] rounded-full shadow-inner transition-all hover:bg-primary cursor-help" title="3 slips occupied by maintenance"></div>
               </div>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl mt-6 border border-error/10 hover:border-error/30 transition-colors">
               <div className="flex gap-3 mb-2 items-center">
                 <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
                 <span className="text-xs font-bold uppercase tracking-widest text-error">Supply Alert</span>
               </div>
               <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">Drone battery replacement surplus is running low. Please submit request to supply chain.</p>
               <button onClick={() => showToast('Generating purchase order PO-8832...', 'success')} className="mt-3 text-[10px] font-extrabold uppercase text-primary tracking-widest hover:underline hover:text-primary-container transition-colors">Draft Order Form</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
