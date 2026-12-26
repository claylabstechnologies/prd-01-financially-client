import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const SystemConfigContext = createContext();

export const SystemConfigProvider = ({ children }) => {
  const [config, setConfig] = useState({
    maintenanceMode: false,
    allowNewRegistrations: true,
    enableAutoQuoteEngine: true,
    enableEmailReminders: true,
    broadcastBanner: { enabled: false, message: '', type: 'info' },
  });

  const fetchConfig = useCallback(async () => {
    try {
      const res = await API.get('/admin/public-config');
      if (res.data) setConfig(res.data);
    } catch (error) {
      console.error('Error loading system config:', error);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return (
    <SystemConfigContext.Provider value={{ config, setConfig, refreshConfig: fetchConfig }}>
      {children}
    </SystemConfigContext.Provider>
  );
};

export const useSystemConfig = () => useContext(SystemConfigContext);