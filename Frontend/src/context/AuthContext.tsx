import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { apiClient, type AuthResponse } from '../api/client';

interface User {
  id: number;
  email: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  
  useEffect(() => {
    const stored = localStorage.getItem('repopilot_auth');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('repopilot_auth');
      }
    }
  }, []);

  const persist = (auth: AuthResponse) => {
    const u: User = { id: auth.user_id, email: auth.email, token: auth.access_token };
    setUser(u);
    localStorage.setItem('repopilot_auth', JSON.stringify(u));
  };

  const login = async (email: string, password: string) => {
    const auth = await apiClient.login(email, password);
    persist(auth);
  };

  const signup = async (email: string, password: string) => {
    const auth = await apiClient.signup(email, password);
    persist(auth);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('repopilot_auth');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}