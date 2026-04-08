import { useState, useEffect } from 'react';
import { api } from '../api';
import { useStore } from '../store/useStore';

export function useInsights(period = 'weekly') {
  const [trends, setTrends] = useState({ labels: [], counts: [] });
  const [topCompanies, setTopCompanies] = useState([]);
  const [topDevices, setTopDevices] = useState([]);
  const [severity, setSeverity] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const addToast = useStore(state => state.addToast);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.getTrends(period),
      api.getTopCompanies(10),
      api.getTopDevices(10),
      api.getSeverity()
    ]).then(([trendsData, companiesData, devicesData, severityData]) => {
      if (isMounted) {
        setTrends(trendsData);
        setTopCompanies(companiesData.companies || []);
        setTopDevices(devicesData.devices || []);
        setSeverity(severityData || {});
        setError(null);
      }
    }).catch(err => {
      if (isMounted) {
        setError(err.message);
        addToast('Failed to load insights', 'error');
      }
    }).finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [period, addToast]);

  return { trends, topCompanies, topDevices, severity, loading, error };
}
