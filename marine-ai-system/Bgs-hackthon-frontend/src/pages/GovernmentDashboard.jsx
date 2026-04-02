import React from 'react';

export default function GovernmentDashboard() {
  return (
    <div className="px-8 py-10 pb-12 min-h-[calc(100vh-4rem)]">
      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Marine Health Score */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_-1px_rgba(15,23,42,0.04)] border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Marine Health Score</p>
            <span className="material-symbols-outlined text-primary" data-icon="water_drop">water_drop</span>
          </div>
          <div className="flex items-end gap-2 mb-2">
            <h3 className="text-4xl font-extrabold text-on-surface tracking-tighter">72%</h3>
            <span className="text-teal-600 text-[10px] font-bold mb-1">+2.4%</span>
          </div>
          <div className="wave-container">
            <div className="wave-fill"></div>
          </div>
        </div>
        
        {/* Active Alerts */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_-1px_rgba(15,23,42,0.04)] border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Alerts</p>
            <span className="material-symbols-outlined text-tertiary" data-icon="emergency">emergency</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-4xl font-extrabold text-on-surface tracking-tighter">5</h3>
            <span className="text-slate-400 text-[10px] font-bold mb-1">Live Priority</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 italic">Requires immediate review</p>
        </div>
        
        {/* Fishing Activity */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_-1px_rgba(15,23,42,0.04)] border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fishing Activity</p>
            <span className="material-symbols-outlined text-primary" data-icon="sailing">sailing</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl font-extrabold text-on-surface tracking-tight">Medium</h3>
          </div>
          <div className="mt-4 flex gap-1">
            <div className="h-1 flex-1 bg-primary-container rounded-full"></div>
            <div className="h-1 flex-1 bg-primary-container rounded-full"></div>
            <div className="h-1 flex-1 bg-slate-200 rounded-full"></div>
          </div>
        </div>
        
        {/* Risk Zones */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_-1px_rgba(15,23,42,0.04)] border border-outline-variant/10">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Zones</p>
            <span className="material-symbols-outlined text-error" data-icon="policy">policy</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-4xl font-extrabold text-on-surface tracking-tighter">3</h3>
            <span className="text-error text-[10px] font-bold mb-1">Critical</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active enforcement required</p>
        </div>
      </div>
      
      {/* Middle Section: Map and Live Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Marine Map Preview */}
        <div className="lg:col-span-2 relative group overflow-hidden rounded-2xl shadow-sm border border-outline-variant/10">
          <div className="absolute inset-0 bg-slate-900/10 z-10 pointer-events-none"></div>
          <img alt="Satellite view of marine coastal management zones" className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-700" data-alt="Detailed satellite map of a tropical coastline with vibrant turquoise waters, green designated ecological zones, and red high-risk maritime monitoring areas" data-location="Indonesia Marine Reserve" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDuFzWQc2VuScXq9Dqj8NeWDPYiHFO8kfl23qd4eOIlwM2EcHqV23hX9bpGWwPfQGj89gYcT-SO2fw1EDZzYkMd0dF02L4uhPBsTsCBqv58sXgNtVOuIwfQ3PCu3MmFRQRoTFzIDHVnztkcvNo5H-IPhywGWgOuGTHyV6m5sW9UV7R-HFVBbJNvhYK22YZckyKdf7BeLzwlz_oAg0ykcda2uHJLDKLCul23ZMSEzvYBKuoWCR_9Zr6x8QdE7eZXcppgEtGqE4jnQA" />
          
          <div className="absolute top-6 left-6 z-20 glass-panel p-4 rounded-xl border border-white/20 relative">
            <h4 className="text-xs font-extrabold text-slate-900 tracking-wider uppercase mb-1">Live Zone Monitoring</h4>
            <p className="text-[10px] text-slate-600">Region: Sector 4-B North Pacific</p>
          </div>
          
          {/* Interactive Markers Overlay */}
          <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-2">
            <div className="glass-panel p-3 rounded-lg flex items-center gap-3 border border-white/20">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-[10px] font-bold text-slate-900">Restricted Zone</span>
            </div>
            <div className="glass-panel p-3 rounded-lg flex items-center gap-3 border border-white/20">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-[10px] font-bold text-slate-900">Sustainable Harvest</span>
            </div>
          </div>
        </div>
        
        {/* Live Alerts List */}
        <div className="bg-surface-container-low p-6 rounded-2xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-xs font-extrabold text-slate-900 tracking-widest uppercase">Live Alerts Feed</h4>
            <span className="px-2 py-0.5 bg-tertiary-container/10 text-tertiary text-[9px] font-bold rounded uppercase">Real-time</span>
          </div>
          
          <div className="space-y-4 flex-1">
            {/* Alert Item */}
            <div className="group cursor-pointer">
              <div className="flex gap-4 p-4 rounded-xl bg-surface-container-lowest hover:bg-white transition-all shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-error-container/30 flex items-center justify-center text-error">
                  <span className="material-symbols-outlined scale-75" data-icon="cyclone">cyclone</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold text-on-surface">Cyclone Warning</p>
                    <span className="text-[9px] text-slate-400">2m ago</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">Category 3 developing in Northwest quadrant.</p>
                </div>
              </div>
            </div>
            
            {/* Alert Item */}
            <div className="group cursor-pointer">
              <div className="flex gap-4 p-4 rounded-xl bg-surface-container-lowest hover:bg-white transition-all shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-tertiary-container/10 flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined scale-75" data-icon="opacity">opacity</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold text-on-surface">Pollution Alert</p>
                    <span className="text-[9px] text-slate-400">14m ago</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">Effluent discharge detected near refinery outlet.</p>
                </div>
              </div>
            </div>
            
            {/* Alert Item */}
            <div className="group cursor-pointer">
              <div className="flex gap-4 p-4 rounded-xl bg-surface-container-lowest hover:bg-white transition-all shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-primary-container/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined scale-75" data-icon="gavel">gavel</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold text-on-surface">Overfishing Alert</p>
                    <span className="text-[9px] text-slate-400">1h ago</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">Vessel activity exceeds capacity in Zone Alpha.</p>
                </div>
              </div>
            </div>
          </div>
          
          <button className="mt-6 w-full py-3 rounded-xl text-[10px] font-bold text-primary tracking-widest uppercase border border-primary/20 hover:bg-primary-container/5 transition-colors">
            View All Activity
          </button>
        </div>
      </div>
      
      {/* Bottom Section: Insights Panel */}
      <div className="bg-surface-container-lowest rounded-3xl p-10 border border-outline-variant/10 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tighter mb-2">Ecological Insights</h2>
            <p className="text-slate-500 text-sm leading-relaxed">Cross-referenced data analysis highlighting critical trends and environmental threats across monitoring sectors.</p>
          </div>
          <button className="px-6 py-3 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl text-xs font-bold tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
            GENERATE FULL REPORT
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Insight Card 1 */}
          <div className="flex gap-6 p-6 rounded-2xl bg-surface-container-low/50 border border-transparent hover:border-outline-variant/20 transition-all group">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined" data-icon="biotech">biotech</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                <p className="text-[10px] font-bold text-error uppercase tracking-widest">Immediate Threat</p>
              </div>
              <h5 className="text-lg font-bold text-on-surface mb-2">Pollution detected near East Coast</h5>
              <p className="text-xs text-slate-500 leading-relaxed">Satellite imaging shows an oil slick stretching 3km offshore. Coastal cleanup crews have been dispatched and legal teams notified of potential vessel origin.</p>
            </div>
          </div>
          
          {/* Insight Card 2 */}
          <div className="flex gap-6 p-6 rounded-2xl bg-surface-container-low/50 border border-transparent hover:border-outline-variant/20 transition-all group">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined" data-icon="waves">waves</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                <p className="text-[10px] font-bold text-tertiary uppercase tracking-widest">Sustainability Risk</p>
              </div>
              <h5 className="text-lg font-bold text-on-surface mb-2">Zone A is overfished</h5>
              <p className="text-xs text-slate-500 leading-relaxed">Biodiversity sensors report a 40% drop in endemic species count. Immediate closure recommended for the next 180 days to allow for ecosystem regeneration.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
