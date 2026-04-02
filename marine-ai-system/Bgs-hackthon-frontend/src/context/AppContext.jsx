import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext();

export const mockUsers = [
  { 
    id: 1, 
    name: "Dir. Aris Thorne", 
    title: "Sector Chief", 
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCNlzt6LykkYd3quccFzyhwa-HY5d-LgOv94JqidS7g36W8KqoTeJaLRc5TPrnW35VkIJSMtrInJSwiU09lhl_VfDi4Y_lZb-I3CivF7z26NM6hl0FQPCkBKTBIemCLyctosIeXtTXUq1evOkncbbaWzVkxlX6hjk8_MNvdJB-vjg6lvjpVsYlsHXwKJq34nVRszjwiCW6amEoIaxFzH9yeofN8jbvKA2PQcBKmTyR7FO7vbK124oRoCkwJufQxfsEousR0VaaG7g" 
  },
  { 
    id: 2, 
    name: "Dr. Elena Rostova", 
    title: "Chief Ecologist", 
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFj5_1oXYQ3B7n7a9x8FkP11m1K4vAzy_xTz-X2Y27a_K_32nL_Wj3wL2rE-wY_I_XgE_c5yA0_oXQ47sPvw3qG7Z9f1XfW6Lw7g3p-V4ZkG4O9N7y8b4LqVpFzDxj3A8e7FhM4M9pQ3hT2g6C0P_4FzvY8aT_B_XvN1m3bC4YgP7rC8H9rF7_bN0jD1k4E6wA9E8T-9gZfZDkQx7YcTfR4E9G_5Wf3Z3TmVN_F-pQ3V7M8aL2cR8yI4oK8P5kE9Z2tDqR" 
  }
];

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error("useApp must be used within an AppProvider");
    return context;
};

export function AppProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = localStorage.getItem("access_token");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return {
          id: 0,
          name: payload.sub || "Marine Operator",
          title: payload.role ? payload.role.replace('_', ' ') : "Authenticated User",
          avatar: "https://ui-avatars.com/api/?name=" + encodeURIComponent(payload.sub || "O") + "&background=006A69&color=fff",
          role: payload.role || "coast_guard"
        };
      }
    } catch(e) {
      console.error("Failed to parse JWT", e);
    }
    return mockUsers[0];
  });

  // Role-based navigation mapping
  const role = currentUser.role || "coast_guard";
  const roleNavMap = {
    coast_guard: [
      { path: '/marine-map', icon: 'map', label: 'Marine Map' },
      { path: '/alerts', icon: 'notifications_active', label: 'Alerts' },
      { path: '/disaster-monitoring', icon: 'warning', label: 'Disaster Monitoring' }
    ],
    fisheries_officer: [
      { path: '/analytics', icon: 'insights', label: 'Analytics' },
      { path: '/resource-planning', icon: 'inventory_2', label: 'Resource Planning' },
      { path: '/reports', icon: 'assessment', label: 'Reports' }
    ],
    marine_biologist: [
      { path: '/analytics', icon: 'insights', label: 'Analytics' },
      { path: '/disaster-monitoring', icon: 'warning', label: 'Disaster Monitoring' },
      { path: '/reports', icon: 'assessment', label: 'Reports' }
    ],
    ngo_worker: [
      { path: '/marine-map', icon: 'map', label: 'Marine Map' },
      { path: '/zone-control', icon: 'layers', label: 'Zone Control' },
      { path: '/reports', icon: 'assessment', label: 'Reports' }
    ]
  };
  const navItems = roleNavMap[role] || [];

  
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark(prev => !prev), []);
  const switchUser = useCallback((user) => setCurrentUser(user), []);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const value = {
    isDark,
    toggleTheme,
    currentUser,
    switchUser,
    toasts,
    showToast,
    removeToast,
    navItems
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}
