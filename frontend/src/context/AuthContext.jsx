import { createContext, useCallback, useContext, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSavedSession());

  const login = useCallback(async (credentials) => {
    const newSession = await authService.login(credentials);
    setSession(newSession);
    return newSession;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
  }, []);

  const user = session?.user || null;
  const isAuthenticated = Boolean(session?.token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token: session?.token || null,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
