import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const initialAlerts = [
  { id: 1, type: 'SOS', severity: 'Critical', source: 'Vessel Bravo-4', area: 'Sector 7C', time: '2m ago', icon: 'emergency', status: 'Active' },
  { id: 2, type: 'Illegal Fishing', severity: 'High', source: 'Satellite-8', area: 'Marine Park Zero', time: '14m ago', icon: 'sailing', status: 'Active' },
  { id: 3, type: 'Oil Leak', severity: 'Emergency', source: 'Drill Rig-Y', area: 'East Shelf', time: '41m ago', icon: 'oil_barrel', status: 'Active' },
  { id: 4, type: 'Coral Temp', severity: 'Warning', source: 'Buoy Cluster A', area: 'Great Reef', time: '1h ago', icon: 'thermostat', status: 'Active' },
];

export default function AlertsManagement() {
  const { showToast } = useApp();
  const [alerts, setAlerts] = useState(initialAlerts);
  const [showModal, setShowModal] = useState(false);
  const [smsSending, setSmsSending] = useState(null); // track which alert is sending SMS
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsForm, setSmsForm] = useState({ message: '', severity: 'DANGER', zone: 'All Zones' });

  const resolveAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
    showToast(`Alert #${id} has been marked as resolved and archived.`, "success");
  };

  // Send SMS for a specific alert card
  const sendAlertSMS = async (alert) => {
    setSmsSending(alert.id);
    try {
      const res = await fetch(`${API_URL}/alerts/sms-broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `${alert.type} — ${alert.severity} level incident detected at ${alert.area}. Source: ${alert.source}. Take immediate precaution.`,
          severity: alert.severity.toUpperCase(),
          zone: alert.area,
        }),
      });
      const data = await res.json();
      showToast(`📲 SMS sent to ${data.sent || 0} fishermen (${data.failed || 0} failed)`, "success");
    } catch {
      showToast("SMS broadcast failed — check backend connection.", "error");
    } finally {
      setSmsSending(null);
    }
  };

  // Custom SMS broadcast from modal
  const sendCustomSMS = async (e) => {
    e.preventDefault();
    if (!smsForm.message.trim()) return;
    try {
      const res = await fetch(`${API_URL}/alerts/sms-broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smsForm),
      });
      const data = await res.json();
      showToast(`📲 SMS broadcast sent to ${data.sent || 0} fishermen`, "success");
      setShowSmsModal(false);
      setSmsForm({ message: '', severity: 'DANGER', zone: 'All Zones' });
    } catch {
      showToast("SMS broadcast failed.", "error");
    }
  };

  const handleAddAlert = (e) => {
    e.preventDefault();
    const newAlert = {
      id: Date.now(),
      type: 'Manual Entry',
      severity: 'Medium',
      source: 'Operator Console',
      area: 'Global Sector',
      time: 'Just now',
      icon: 'report_problem',
      status: 'Active'
    };
    setAlerts([newAlert, ...alerts]);
    setShowModal(false);
    showToast("Manual alert inserted successfully into the active queue.", "success");
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)] relative">
      {/* Header Info */}
      <div className="flex flex-wrap justify-between items-end mb-10 gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">Active Alerts</h1>
          <p className="text-sm font-medium text-slate-500">Live multi-source emergency incident management</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-surface-container-lowest px-6 py-3 rounded-2xl border border-outline-variant/10 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Critical Priority</p>
            <p className="text-2xl font-extrabold text-error">{alerts.filter(a => a.severity === 'Critical' || a.severity === 'Emergency').length}</p>
          </div>
          <div className="bg-surface-container-lowest px-6 py-3 rounded-2xl border border-outline-variant/10 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Active</p>
            <p className="text-2xl font-extrabold text-on-surface">{alerts.length}</p>
          </div>

          {/* SMS Broadcast Button */}
          <button
            onClick={() => setShowSmsModal(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            <span className="material-symbols-outlined text-lg">sms</span>
            📲 SMS All Fishermen
          </button>
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {alerts.length === 0 ? (
           <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-surface-container-lowest rounded-[3rem] border border-dashed border-outline-variant/20 italic font-medium">
             <span className="material-symbols-outlined text-6xl mb-4 opacity-20">notifications_off</span>
             No active alerts in the current sector.
           </div>
         ) : alerts.map((alert) => (
           <div key={alert.id} className="bg-surface-container-lowest rounded-[2.5rem] p-6 border border-outline-variant/10 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all group flex flex-col justify-between min-h-[340px]">
              <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded-2xl ${alert.severity === 'Critical' ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'} group-hover:scale-110 transition-transform`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{alert.icon}</span>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{alert.time}</span>
                   <span className={`text-[10px] font-extrabold uppercase mt-1 ${alert.severity === 'Critical' ? 'text-error' : 'text-primary'}`}>{alert.severity}</span>
                </div>
              </div>
              
              <div className="mb-8">
                <h3 className="text-xl font-extrabold text-on-surface mb-2">{alert.type}</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">sensors</span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{alert.source}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">location_on</span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{alert.area}</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-outline-variant/10 pt-4 space-y-3">
                  {/* SMS Alert to Fishermen */}
                  <button
                    onClick={() => sendAlertSMS(alert)}
                    disabled={smsSending === alert.id}
                    className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                      smsSending === alert.id
                        ? 'bg-gray-200 text-gray-400 cursor-wait'
                        : 'bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">sms</span>
                    {smsSending === alert.id ? 'Sending SMS...' : '📲 SMS to Fishermen'}
                  </button>

                  {/* Mark Resolved */}
                  <button onClick={() => resolveAlert(alert.id)} className="w-full py-3 bg-surface-container-low hover:bg-primary hover:text-white rounded-xl text-on-surface-variant font-bold text-xs uppercase tracking-widest transition-all">
                    Mark Resolved
                  </button>
              </div>
           </div>
         ))}
      </div>

      {/* FAB for New Alert */}
      <button 
        onClick={() => setShowModal(true)}
        className="fixed bottom-10 left-1/2 -translate-x-1/2 md:left-auto md:right-10 md:translate-x-0 z-50 w-20 h-20 bg-primary text-white rounded-full shadow-[0_12px_48px_-4px_rgba(0,106,105,0.4)] flex items-center justify-center hover:scale-110 hover:brightness-110 active:scale-95 transition-all text-4xl"
      >
        <span className="material-symbols-outlined text-4xl" data-icon="add">add</span>
      </button>

      {/* New Alert Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-surface-container-lowest rounded-[3rem] p-10 max-w-lg w-full m-4 shadow-3xl border border-outline-variant/30 animate-in slide-in-from-bottom-8 duration-500">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-extrabold text-on-surface">New Manual Alert</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-on-surface transition-colors">
                  <span className="material-symbols-outlined text-3xl">close</span>
                </button>
              </div>
              <form onSubmit={handleAddAlert} className="space-y-8">
                 <div className="space-y-2 group">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block px-1">Alert Category</label>
                   <select className="w-full bg-surface-container border-none py-4 px-6 rounded-2xl font-bold text-on-surface focus:ring-2 focus:ring-primary appearance-none transition-all">
                     <option>Unidentified Vessel</option>
                     <option>Hazardous Material</option>
                     <option>Biological Anomaly</option>
                   </select>
                 </div>
                 <div className="space-y-2 group text-on-surface">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block px-1">Location / Sector</label>
                   <input 
                      type="text" 
                      placeholder="e.g. North Ridge A-4" 
                      required 
                      className="w-full bg-surface-container border-none py-4 px-6 rounded-2xl font-bold placeholder:text-slate-400 focus:ring-2 focus:ring-primary transition-all" 
                    />
                 </div>
                 <button type="submit" className="w-full py-5 bg-primary text-white rounded-2xl font-extrabold shadow-xl hover:brightness-110 transition-all active:scale-98">
                   Insert Management Queue
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* SMS Broadcast Modal */}
      {showSmsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
           <div className="bg-surface-container-lowest rounded-[3rem] p-10 max-w-lg w-full m-4 shadow-3xl border border-outline-variant/30">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-extrabold text-on-surface">📲 SMS Broadcast</h2>
                  <p className="text-xs text-slate-500 mt-1">Send emergency SMS to all registered fishermen</p>
                </div>
                <button onClick={() => setShowSmsModal(false)} className="text-slate-400 hover:text-on-surface transition-colors">
                  <span className="material-symbols-outlined text-3xl">close</span>
                </button>
              </div>
              <form onSubmit={sendCustomSMS} className="space-y-6">
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block px-1">Severity Level</label>
                   <select
                     value={smsForm.severity}
                     onChange={e => setSmsForm(f => ({ ...f, severity: e.target.value }))}
                     className="w-full bg-surface-container border-none py-4 px-6 rounded-2xl font-bold text-on-surface focus:ring-2 focus:ring-primary appearance-none"
                   >
                     <option value="DANGER">🔴 DANGER</option>
                     <option value="WARNING">🟡 WARNING</option>
                     <option value="INFO">🔵 INFO</option>
                   </select>
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block px-1">Zone</label>
                   <input 
                      type="text" 
                      value={smsForm.zone}
                      onChange={e => setSmsForm(f => ({ ...f, zone: e.target.value }))}
                      placeholder="e.g. Zone B-7, Udupi" 
                      className="w-full bg-surface-container border-none py-4 px-6 rounded-2xl font-bold text-on-surface placeholder:text-slate-400 focus:ring-2 focus:ring-primary" 
                    />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block px-1">Emergency Message</label>
                   <textarea
                     value={smsForm.message}
                     onChange={e => setSmsForm(f => ({ ...f, message: e.target.value }))}
                     rows={3}
                     required
                     placeholder="Type the emergency message to send to all fishermen..."
                     className="w-full bg-surface-container border-none py-4 px-6 rounded-2xl font-bold text-on-surface placeholder:text-slate-400 focus:ring-2 focus:ring-primary resize-none"
                   />
                 </div>

                 <div className="bg-red-50 rounded-2xl p-4 border border-red-200">
                   <p className="text-xs text-red-700 font-medium">
                     ⚠️ This will send an SMS to <strong>ALL registered fishermen</strong> with phone numbers. Use only for genuine emergencies.
                   </p>
                 </div>

                 <button type="submit" className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-extrabold shadow-xl transition-all active:scale-98 flex items-center justify-center gap-3">
                   <span className="material-symbols-outlined">send</span>
                   Send Emergency SMS Now
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
