import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lt_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('lt_token');
    if (token) {
      authService.me()
        .then(res => { setUser(res.user); localStorage.setItem('lt_user', JSON.stringify(res.user)); })
        .catch(() => { localStorage.removeItem('lt_token'); localStorage.removeItem('lt_user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    localStorage.setItem('lt_token', res.token);
    localStorage.setItem('lt_user', JSON.stringify(res.user));
    setUser(res.user);
    return res;
  };

  const register = async (data) => {
    const res = await authService.register(data);
    localStorage.setItem('lt_token', res.token);
    localStorage.setItem('lt_user', JSON.stringify(res.user));
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    try { await authService.logout(); } catch {}
    localStorage.removeItem('lt_token');
    localStorage.removeItem('lt_user');
    setUser(null);
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('lt_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

