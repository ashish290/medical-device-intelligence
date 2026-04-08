import { useState, useCallback, useEffect } from 'react';
import { api } from '../api';
import { useStore } from '../store/useStore';

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const filters = useStore(state => state.filters);
  const addToast = useStore(state => state.addToast);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getEvents(filters);
      setEvents(data.events || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      addToast('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, addToast]);

  // Fetch whenever filters change
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, pagination, loading, error, fetchEvents };
}
