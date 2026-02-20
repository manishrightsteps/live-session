import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../services/sessions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('rs_token') || '');
  const [user, setUser] = useState(null);
  const [parentProfile, setParentProfile] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [role, setRole] = useState(null); // 'PARENT' | 'TUTOR' | 'ADMIN' etc.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMe = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await getMe();
      const { user: u, parentProfile: pp, subscription: sub } = res.data.data;
      setUser(u);
      setParentProfile(pp || null);
      setSubscription(sub || null);
      // Determine primary role
      const roles = u.roles || [];
      if (roles.includes('TUTOR')) setRole('TUTOR');
      else if (roles.includes('PARENT')) setRole('PARENT');
      else if (roles.includes('ADMIN')) setRole('ADMIN');
      else setRole(roles[0] || 'UNKNOWN');
    } catch (err) {
      setError(err.response?.data?.message || 'Token invalid or expired');
      setToken('');
      setUser(null);
      localStorage.removeItem('rs_token');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      fetchMe();
    }
  }, [token, user, fetchMe]);

  const saveToken = (t) => {
    localStorage.setItem('rs_token', t);
    setToken(t);
    setUser(null); // will trigger fetchMe
  };

  const logout = () => {
    localStorage.removeItem('rs_token');
    setToken('');
    setUser(null);
    setRole(null);
    setParentProfile(null);
    setSubscription(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, parentProfile, subscription, role, loading, error, saveToken, logout, refetch: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
