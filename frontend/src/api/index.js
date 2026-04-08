import axios from 'axios';

const BASE = '/api';

export const api = {
  // Events
  getEvents: (filters) => {
    // Remove empty strings or null keys from params
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v != null && v !== '')
    );
    return axios.get(`${BASE}/events`, { params: cleanFilters }).then(res => res.data);
  },
  getEvent: (id) => axios.get(`${BASE}/events/${id}`).then(res => res.data),
  getSummary: () => axios.get(`${BASE}/events/summary`).then(res => res.data),
  nlQuery: (q) => axios.get(`${BASE}/events/nl-query`, { params: { q } }).then(res => res.data),

  // Sources
  getSources: () => axios.get(`${BASE}/sources`).then(res => res.data),

  // Insights
  getTrends: (period) => axios.get(`${BASE}/insights/trends`, { params: { period } }).then(res => res.data),
  getTopCompanies: (limit = 10) => axios.get(`${BASE}/insights/top-companies`, { params: { limit } }).then(res => res.data),
  getTopDevices: (limit = 10) => axios.get(`${BASE}/insights/top-devices`, { params: { limit } }).then(res => res.data),
  getSeverity: () => axios.get(`${BASE}/insights/severity`).then(res => res.data),

  // Pipeline
  getPipelineStatus: () => axios.get(`${BASE}/pipeline/status`).then(res => res.data),
  triggerPipeline: () => axios.post(`${BASE}/pipeline/trigger`).then(res => res.data),

  // Health
  getHealth: () => axios.get(`${BASE}/health`).then(res => res.data),
};
