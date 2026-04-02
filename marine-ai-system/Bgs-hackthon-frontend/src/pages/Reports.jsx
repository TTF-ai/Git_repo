import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const initialReports = [
  {
    id: 1,
    title: 'Coral Reef Thermal Stress Analysis',
    requestor: 'Cmdr. Sterling',
    type: 'PDF',
    icon: 'picture_as_pdf',
    status: 'Completed',
    statusColor: 'green'
  },
  {
    id: 2,
    title: 'Unregulated Fishing - Raw Coordinates',
    requestor: 'Automated System Export',
    type: 'CSV',
    icon: 'csv',
    status: 'Processing',
    statusColor: 'blue'
  }
];

export default function Reports() {
  const { showToast } = useApp();
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState('All');

  const handleGenerate = () => {
    const newReport = {
      id: Date.now(),
      title: 'Custom Intelligence Query Output',
      requestor: 'Current User',
      type: 'PDF',
      icon: 'picture_as_pdf',
      status: 'Processing',
      statusColor: 'blue'
    };
    setReports([newReport, ...reports]);
    showToast("New report generation started.", "info");
  };

  const handleDownload = (report) => {
    if (report.status === 'Processing') {
      showToast("This report is still processing. Please check back later.", "info");
    } else {
      showToast(`Downloading ${report.title}.${report.type.toLowerCase()}...`, "success");
    }
  };

  const filteredReports = reports.filter(r => filter === 'All' || r.status === filter);

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-surface tracking-tight text-on-surface">Intelligence Reports</h1>
        <p className="text-sm font-medium text-slate-500 mt-2">Generate and review multi-sector compliance analytics and ecological impact datasets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Placeholder Report Card */}
        <div onClick={() => showToast("Downloading Q1 Biodiversity Census...", "success")} className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10 cursor-pointer hover:border-primary/30 transition-colors group">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined">assignment</span>
          </div>
          <h3 className="text-lg font-bold text-on-surface mb-2">Q1 Biodiversity Census</h3>
          <p className="text-xs text-slate-500 mb-4 h-8">Complete taxonomy count and variations for Sector Aleph.</p>
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4 border-t border-outline-variant/10">
            <span>Generated: Today</span>
            <span className="text-primary group-hover:underline">Download PDF</span>
          </div>
        </div>

        {/* Placeholder Report Card */}
        <div onClick={() => showToast("Downloading Vessel Compliance Logs...", "success")} className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10 cursor-pointer hover:border-primary/30 transition-colors group">
          <div className="w-12 h-12 rounded-xl bg-tertiary-container/10 text-tertiary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined">gavel</span>
          </div>
          <h3 className="text-lg font-bold text-on-surface mb-2">Vessel Compliance Logs</h3>
          <p className="text-xs text-slate-500 mb-4 h-8">Tracking infractions along commercial transit lanes.</p>
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4 border-t border-outline-variant/10">
            <span>Generated: 2 days ago</span>
            <span className="text-primary group-hover:underline">Download CSV</span>
          </div>
        </div>

        {/* Generate Report Button */}
        <div onClick={handleGenerate} className="bg-primary/5 p-6 rounded-2xl border border-primary/20 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-primary/10 transition-colors h-full min-h-[220px] active:scale-95 duration-200 group">
          <span className="material-symbols-outlined text-4xl text-primary mb-3 group-hover:scale-110 transition-transform">add_circle</span>
          <h3 className="text-sm font-extrabold text-primary tracking-widest uppercase">Generate New Report</h3>
          <p className="text-[10px] text-primary/70 mt-2 max-w-[200px]">Query the OceanAI database to build custom insights.</p>
        </div>
      </div>
      
      {/* List layout */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-outline-variant/10 flex justify-between items-center bg-surface-container-low/30">
             <h3 className="font-bold text-on-surface">Recent Generation History</h3>
             <select 
               value={filter}
               onChange={(e) => setFilter(e.target.value)}
               className="text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest bg-transparent border-none cursor-pointer focus:ring-0">
               <option value="All">All Statuses</option>
               <option value="Completed">Completed</option>
               <option value="Processing">Processing</option>
             </select>
        </div>
        <div className="divide-y divide-outline-variant/10">
           {filteredReports.length === 0 ? (
              <div className="p-8 text-center text-slate-400 font-medium whitespace-nowrap">No reports match the current filter.</div>
           ) : filteredReports.map((report) => (
             <div key={report.id} onClick={() => handleDownload(report)} className="p-5 flex items-center gap-4 hover:bg-surface-container-low cursor-pointer transition-colors group">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${report.statusColor}-50 dark:bg-${report.statusColor}-900/20 text-${report.statusColor}-600`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{report.icon}</span>
                </div>
                <div className="flex-1 overflow-hidden">
                   <h4 className="text-sm font-bold text-on-surface truncate">{report.title}</h4>
                   <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 truncate">Requested by {report.requestor}</p>
                </div>
                <span className={`px-2 py-1 bg-${report.statusColor}-50 dark:bg-${report.statusColor}-900/30 text-${report.statusColor}-700 dark:text-${report.statusColor}-400 text-[10px] font-bold rounded uppercase tracking-wider`}>
                  {report.status}
                </span>
                <button className="p-2 text-slate-400 hover:text-primary transition-colors group-hover:scale-110 shrink-0">
                  <span className="material-symbols-outlined">{report.status === 'Completed' ? 'download' : 'sync'}</span>
                </button>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
