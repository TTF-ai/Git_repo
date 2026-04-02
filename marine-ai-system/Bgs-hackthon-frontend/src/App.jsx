import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import { AppProvider, useApp } from './context/AppContext';

import GovernmentDashboard from './pages/GovernmentDashboard';
import MarineMap from './pages/MarineMap';
import ZoneControl from './pages/ZoneControl';
import Reports from './pages/Reports';
import ResourcePlanning from './pages/ResourcePlanning';
import AlertsManagement from './pages/AlertsManagement';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import DisasterMonitoring from './pages/DisasterMonitoring';
import Settings from './pages/Settings';

import ArjunPage from './context/Coast_Guard';
import RajanPage from './context/Fisheries_officer';
import KavithaPage from './context/Marine_Biologist';
import SelviPage from './context/Ngo_worker';

const ProtectedRoute = () => {
  const { navItems } = useApp();
  const location = useLocation();
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Settings is accessible to all authenticated users regardless of role
  if (location.pathname === '/settings') {
    return <Outlet />;
  }

  const allowedPaths = navItems.map(item => item.path);
  if (!allowedPaths.includes(location.pathname)) {
    return <Navigate to={allowedPaths[0] || "/login"} replace />;
  }

  return <Outlet />;
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            <Route element={<ProtectedRoute />}>
              <Route path="/government-dashboard" element={<GovernmentDashboard />} />
              <Route path="/marine-map" element={<MarineMap />} />
              <Route path="/alerts" element={<AlertsManagement />} />
              <Route path="/analytics" element={<AnalyticsDashboard />} />
              <Route path="/zone-control" element={<ZoneControl />} />
              <Route path="/disaster-monitoring" element={<DisasterMonitoring />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/resource-planning" element={<ResourcePlanning />} />
              <Route path="/arjun" element={<ArjunPage />} />
              <Route path="/rajan" element={<RajanPage />} />
              <Route path="/kavitha" element={<KavithaPage />} />
              <Route path="/selvi" element={<SelviPage />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
