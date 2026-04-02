import React from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ToastContainer from './Toast';
import heroLogo from '../assets/hero.png';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme, currentUser, navItems } = useApp();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    window.location.href = '/login';
  };

  return (
    <div className="bg-surface font-body text-on-surface antialiased min-h-screen overflow-hidden flex flex-col relative transition-colors duration-300">
      <ToastContainer />

      {/* SideNavBar */}
      <aside className="fixed left-0 top-0 h-full w-64 z-[60] bg-slate-100 dark:bg-slate-950 border-r border-slate-200/50 dark:border-slate-800/50 flex flex-col p-4 gap-2 font-manrope text-sm font-medium transition-colors duration-300">
        <div className="flex items-center gap-3 px-2 mb-8 mt-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-lg overflow-hidden shrink-0">
            <img alt="Marine Watch Logo" className="w-full h-full object-cover" src={heroLogo} />
          </div>
          <div className="overflow-hidden">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 leading-tight truncate">Marine Watch</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 truncate">Karavali Coast</p>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto pr-2 custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:scale-[0.98] cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm font-semibold'
                    : 'text-slate-500 hover:text-on-surface hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="material-symbols-outlined shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col gap-1">
          <Link
            to="/settings"
            className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
              location.pathname === '/settings'
                ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <span className="material-symbols-outlined">settings</span>
            <span className="text-sm font-medium">Settings</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] z-50 bg-slate-50/60 dark:bg-slate-900/60 backdrop-blur-xl flex justify-between items-center h-16 px-8 shadow-sm font-manrope tracking-tight border-b border-outline-variant/30 transition-colors duration-300">
        <div className="flex items-center gap-6 flex-1">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-on-surface capitalize">
              {(currentUser.role || '').replace(/_/g, ' ')}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Karavali Marine Authority</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors rounded-full cursor-pointer active:scale-95"
            title={isDark ? 'Enable Light Mode' : 'Enable Dark Mode'}
          >
            <span className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
          </button>

          {/* Notifications */}
          <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors rounded-full relative cursor-pointer active:scale-95">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />

          {/* User avatar */}
          <Link to="/settings" className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            <img
              alt="User avatar"
              className="w-8 h-8 rounded-full border-2 border-primary/20 object-cover"
              src={currentUser.avatar}
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-none">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 mt-0.5 capitalize">{(currentUser.role || '').replace(/_/g, ' ')}</p>
            </div>
          </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2 text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors rounded-full cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </header>

      {/* Page content */}
      <div className="ml-64 pt-16 h-screen w-[calc(100%-16rem)] overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
