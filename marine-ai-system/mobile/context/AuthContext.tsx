import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

export const API_BASE = 'http://192.168.64.197:8000';

interface AuthState {
  token: string | null;
  username: string | null;
  role: string | null;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, username: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    username: null,
    role: null,
    isLoading: true,
  });

  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('access_token');
        const username = await SecureStore.getItemAsync('username');
        const role = await SecureStore.getItemAsync('role');
        setState({ token, username, role, isLoading: false });
      } catch {
        setState(s => ({ ...s, isLoading: false }));
      }
    })();
  }, []);

  const login = async (token: string, username: string, role: string) => {
    await SecureStore.setItemAsync('access_token', token);
    await SecureStore.setItemAsync('username', username);
    await SecureStore.setItemAsync('role', role);
    setState({ token, username, role, isLoading: false });
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('username');
    await SecureStore.deleteItemAsync('role');
    setState({ token: null, username: null, role: null, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
