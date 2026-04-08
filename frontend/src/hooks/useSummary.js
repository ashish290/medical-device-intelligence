import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useStore } from '../store/useStore';

export function useSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const addToast = useStore(state => state.addToast);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await api.getSummary();
      setSummary(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      addToast('Failed to load summary', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchSummary();
    
    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchSummary, 60000);
    return () => clearInterval(interval);
  }, [fetchSummary]);

  return { summary, loading, error, refresh: fetchSummary };
}
