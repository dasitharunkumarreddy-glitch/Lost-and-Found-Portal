import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { TOKEN_KEY } from '../services/api';
import { getApiErrorMessage } from '../services/errors';
import AuthContext from './auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback((notify = false) => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    if (notify) toast.success('You have been signed out.');
  }, []);

  useEffect(() => {
    let active = true;
    const onExpired = () => {
      if (!active) return;
      setUser(null);
      toast.error('Your session expired. Please sign in again.');
    };
    window.addEventListener('auth:expired', onExpired);

    const verifySession = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const response = await authService.me();
        if (active) setUser(response.user);
      } catch (error) {
        if (active && error.response?.status !== 401) {
          toast.error(getApiErrorMessage(error));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
      window.removeEventListener('auth:expired', onExpired);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    localStorage.setItem(TOKEN_KEY, response.token);
    setUser(response.user);
    return response.user;
  }, []);

  const register = useCallback((details) => authService.register(details), []);
  const registerStaff = useCallback((details) => authService.registerStaff(details), []);

  const value = useMemo(
    () => ({ user, loading, login, register, registerStaff, logout }),
    [user, loading, login, register, registerStaff, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
