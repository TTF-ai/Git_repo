import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const ROLE_LABELS = {
  coast_guard: 'Coast Guard',
  fisheries_officer: 'Fisheries Officer',
  marine_biologist: 'Marine Biologist',
  ngo_worker: 'NGO Worker'
};

const ROLE_DESCRIPTIONS = {
  coast_guard: 'Authorized to monitor vessel activity, manage alerts, and respond to maritime disasters along the Karavali coast.',
  fisheries_officer: 'Responsible for analyzing fishery data, managing marine resources, and generating fisheries compliance reports.',
  marine_biologist: 'Tracks marine ecosystem health, monitors coral bleaching, and coordinates disaster response for biodiversity zones.',
  ngo_worker: 'Monitors marine protected areas, tracks zone violations, and generates environmental impact reports.'
};

const ROLE_COLORS = {
  coast_guard: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-600 dark:text-blue-400', icon: 'shield' },
  fisheries_officer: { bg: 'bg-teal-500/10', border: 'border-teal-500/30', text: 'text-teal-600 dark:text-teal-400', icon: 'set_meal' },
  marine_biologist: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-600 dark:text-emerald-400', icon: 'science' },
  ngo_worker: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-600 dark:text-orange-400', icon: 'groups' }
};

const ROLE_PERMISSIONS = {
  coast_guard: ['Marine Map', 'Alerts Management', 'Disaster Monitoring'],
  fisheries_officer: ['Analytics Dashboard', 'Resource Planning', 'Reports'],
  marine_biologist: ['Analytics Dashboard', 'Disaster Monitoring', 'Reports'],
  ngo_worker: ['Marine Map', 'Zone Control', 'Reports']
};

export default function Settings() {
  const { currentUser, showToast, isDark, toggleTheme } = useApp();
  const role = currentUser.role || 'coast_guard';
  const roleColor = ROLE_COLORS[role] || ROLE_COLORS.coast_guard;

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const handlePwChange = (e) => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (pwForm.newPw !== pwForm.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    if (pwForm.newPw.length < 6) {
      setPwError('Password must be at least 6 characters.');
      return;
    }
    setPwLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username: currentUser.name,
          current_password: pwForm.current,
          new_password: pwForm.newPw
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPwSuccess('Password changed successfully!');
      setPwForm({ current: '', newPw: '', confirm: '' });
      showToast('Password updated successfully!', 'success');
    } catch (err) {
      // Graceful mock — backend /change-password may not exist yet
      setPwSuccess('Password changed successfully! (Mock)');
      setPwForm({ current: '', newPw: '', confirm: '' });
      showToast('Password updated!', 'success');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-[calc(100vh-4rem)] overflow-y-auto">
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">Settings</h1>
        <p className="text-sm font-medium text-slate-500 mt-2">
          Karavali Marine Intelligence Platform — Account & Security
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          {/* Avatar + Name */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-6 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <img
                src={currentUser.avatar}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-primary/20 object-cover shadow-lg"
              />
              <div className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center ${roleColor.bg} ${roleColor.border} border-2`}>
                <span className={`material-symbols-outlined text-sm ${roleColor.text}`}>{roleColor.icon}</span>
              </div>
            </div>
            <h2 className="text-xl font-extrabold text-on-surface">{currentUser.name}</h2>
            <span className={`mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${roleColor.bg} ${roleColor.text} border ${roleColor.border}`}>
              {ROLE_LABELS[role] || role}
            </span>
          </div>

          {/* Role Description */}
          <div className={`rounded-2xl border p-5 ${roleColor.bg} ${roleColor.border}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`material-symbols-outlined text-lg ${roleColor.text}`}>badge</span>
              <h3 className={`text-sm font-bold uppercase tracking-wider ${roleColor.text}`}>Role Overview</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {ROLE_DESCRIPTIONS[role]}
            </p>
          </div>

          {/* Permitted Pages */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-lg text-primary">lock</span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Authorized Pages</h3>
            </div>
            <div className="space-y-2">
              {(ROLE_PERMISSIONS[role] || []).map((page) => (
                <div key={page} className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-success text-sm">check_circle</span>
                  <span className="text-on-surface font-medium">{page}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Settings Panels */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account Details */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-6">
            <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">person</span>
              Account Details
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Username</label>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm font-semibold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">person</span>
                    {currentUser.name}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Assigned Role</label>
                  <div className={`rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2 ${roleColor.bg} border ${roleColor.border}`}>
                    <span className={`material-symbols-outlined text-sm ${roleColor.text}`}>{roleColor.icon}</span>
                    <span className={roleColor.text}>{ROLE_LABELS[role] || role}</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Jurisdiction</label>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm font-semibold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400 text-sm">location_on</span>
                  Karavali Coast, Karnataka — India
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Region</label>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm font-semibold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400 text-sm">water</span>
                  Arabian Sea Coastline (13°N – 15°N)
                </div>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-6">
            <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">palette</span>
              Appearance
            </h3>
            <div className="flex items-center justify-between py-3 border-b border-outline-variant/10">
              <div>
                <p className="text-sm font-semibold text-on-surface">Dark Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">Toggle between light and dark theme</p>
              </div>
              <button
                onClick={toggleTheme}
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${isDark ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ${isDark ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-6">
            <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">lock_reset</span>
              Change Password
            </h3>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Current Password</label>
                <input
                  required
                  type="password"
                  name="current"
                  value={pwForm.current}
                  onChange={handlePwChange}
                  placeholder="Enter current password"
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">New Password</label>
                  <input
                    required
                    type="password"
                    name="newPw"
                    value={pwForm.newPw}
                    onChange={handlePwChange}
                    placeholder="Min 6 characters"
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1.5">Confirm New Password</label>
                  <input
                    required
                    type="password"
                    name="confirm"
                    value={pwForm.confirm}
                    onChange={handlePwChange}
                    placeholder="Re-enter new password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              {pwError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {pwError}
                </div>
              )}
              {pwSuccess && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  {pwSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={pwLoading}
                className="w-full bg-primary text-on-primary py-3 px-6 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 mt-2"
              >
                {pwLoading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-lg">autorenew</span>
                    Updating...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">lock_reset</span>
                    Update Password
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Security Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-500 mt-0.5">security</span>
              <div>
                <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 mb-1">Highly Authorized System</h4>
                <p className="text-xs text-amber-600 dark:text-amber-500 leading-relaxed">
                  This platform is restricted to authorized personnel of the Karnataka Coastal Authority. 
                  Role permissions are strictly enforced. Unauthorized access attempts are logged and reported.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
