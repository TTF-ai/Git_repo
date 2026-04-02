import React from 'react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed bottom-10 right-10 z-[100] flex flex-col gap-4 pointer-events-none max-w-sm w-full">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
}

function Toast({ toast, onRemove }) {
  const { id, message, type } = toast;

  const typeConfig = {
    success: { icon: 'check_circle', color: 'bg-emerald-500', label: 'Success' },
    error: { icon: 'error', color: 'bg-error', label: 'Error' },
    info: { icon: 'info', color: 'bg-primary', label: 'Notification' }
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <div className={`pointer-events-auto flex items-center gap-4 p-4 rounded-2xl shadow-2xl border border-white/20 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 text-on-surface animate-in slide-in-from-right duration-300 editorial-shadow`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${config.color} shadow-lg shrink-0`}>
        <span className="material-symbols-outlined text-lg" data-icon={config.icon}>{config.icon}</span>
      </div>
      <div className="flex-1 overflow-hidden pr-2">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">{config.label}</p>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-tight">{message}</p>
      </div>
      <button 
        onClick={() => onRemove(id)}
        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        <span className="material-symbols-outlined text-lg">close</span>
      </button>
    </div>
  );
}
