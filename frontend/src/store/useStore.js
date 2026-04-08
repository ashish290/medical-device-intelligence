import { create } from 'zustand';

const defaultFilters = {
  start_date: '',
  end_date: '',
  company_name: '',
  device_name: '',
  event_type: '',
  country: '',
  source: '',
  severity: '',
  page: 1,
  page_size: 20,
  sort_by: 'event_date',
  sort_order: 'desc'
};

export const useStore = create((set) => ({
  // Toasts
  toasts: [],
  addToast: (message, type = 'info') => set((state) => {
    const id = Date.now().toString();
    return {
      toasts: [...state.toasts, { id, message, type }]
    };
  }),
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id)
  })),

  // Filters (Events Explorer)
  filters: { ...defaultFilters },
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),
  resetFilters: () => set({ filters: { ...defaultFilters } }),

  // Selected event (modal)
  selectedEventId: null,
  setSelectedEventId: (id) => set({ selectedEventId: id }),
}));
