import { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isImpersonating, setIsImpersonating] = useState(
    () => Boolean(localStorage.getItem('financialy_root_token'))
  );

  const verifySession = async () => {
    const token = localStorage.getItem('financialy_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await API.get('/auth/me');
      setUser(res.data);
    } catch (error) {
      localStorage.removeItem('financialy_token');
      localStorage.removeItem('financialy_root_token');
      setIsImpersonating(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifySession();
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('financialy_token', res.data.token);
    localStorage.removeItem('financialy_root_token');
    setIsImpersonating(false);
    setUser(res.data);
    return res.data;
  };

  const register = async (formData) => {
    const res = await API.post('/auth/register', formData);
    localStorage.setItem('financialy_token', res.data.token);
    setUser(res.data);
    return res.data;
  };

  // Root Admin -> Switch into a Business Admin's workspace
  const impersonateTenant = async (userId) => {
    const currentRootToken = localStorage.getItem('financialy_token');
    const res = await API.post(`/admin/users/${userId}/impersonate`);
    localStorage.setItem('financialy_root_token', currentRootToken);
    localStorage.setItem('financialy_token', res.data.token);
    setIsImpersonating(true);
    setUser(res.data);
    return res.data;
  };

  // Return back to Root Admin Console
  const exitImpersonation = async () => {
    const rootToken = localStorage.getItem('financialy_root_token');
    if (!rootToken) return;
    localStorage.setItem('financialy_token', rootToken);
    localStorage.removeItem('financialy_root_token');
    setIsImpersonating(false);
    await verifySession();
  };

  const logout = () => {
    localStorage.removeItem('financialy_token');
    localStorage.removeItem('financialy_root_token');
    setIsImpersonating(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isImpersonating,
        login,
        register,
        impersonateTenant,
        exitImpersonation,
        refreshUser: verifySession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);