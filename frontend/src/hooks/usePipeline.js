import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useStore } from '../store/useStore';

export function usePipeline() {
  const [runs, setRuns] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const addToast = useStore(state => state.addToast);

  const fetchStatus = useCallback(async () => {
    try {
      const data = await api.getPipelineStatus();
      setRuns(data.runs || []);
      setIsRunning(data.is_running || false);
    } catch (err) {
      console.error('Failed to fetch pipeline status:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const triggerPipeline = async () => {
    setTriggering(true);
    try {
      await api.triggerPipeline();
      addToast('Pipeline triggered successfully', 'success');
      // Immediately fetch status to show it's running
      await fetchStatus();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to trigger pipeline', 'error');
    } finally {
      setTriggering(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    // Poll every 5 seconds if a pipeline is currently running
    let interval;
    if (isRunning) {
      interval = setInterval(fetchStatus, 5000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, fetchStatus]);

  return { runs, isRunning, loading, triggering, triggerPipeline };
}
