import { Search, RotateCcw, Download } from 'lucide-react';
import { useStore } from '../../store/useStore';

export function FilterBar({ onSearch, onExport }) {
  const { filters, setFilters, resetFilters } = useStore();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters({ [name]: value });
  };

  const handleSearch = () => {
    setFilters({ page: 1 });
    onSearch();
  };

  const handleReset = () => {
    resetFilters();
    onSearch(); // Trigger search with reset filters
  };

  return (
    <div className="card mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Date Range */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Start Date</label>
          <input type="date" name="start_date" value={filters.start_date || ''} onChange={handleChange} className="input text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">End Date</label>
          <input type="date" name="end_date" value={filters.end_date || ''} onChange={handleChange} className="input text-sm" />
        </div>

        {/* Categories */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Event Type</label>
          <select name="event_type" value={filters.event_type || ''} onChange={handleChange} className="input text-sm">
            <option value="">All Types</option>
            <option value="recall">Recall</option>
            <option value="adverse_event">Adverse Event</option>
            <option value="safety_alert">Safety Alert</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Severity</label>
          <select name="severity" value={filters.severity || ''} onChange={handleChange} className="input text-sm">
            <option value="">All Severities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>

        {/* Sources */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Country</label>
          <select name="country" value={filters.country || ''} onChange={handleChange} className="input text-sm">
            <option value="">All Countries</option>
            <option value="USA">USA</option>
            <option value="India">India</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Source</label>
          <select name="source" value={filters.source || ''} onChange={handleChange} className="input text-sm">
            <option value="">All Sources</option>
            <option value="USFDA">USFDA</option>
            <option value="CDSCO">CDSCO</option>
          </select>
        </div>

        {/* Text Search */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Company</label>
          <input type="text" name="company_name" placeholder="Search companies..." value={filters.company_name || ''} onChange={handleChange} className="input text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Device</label>
          <input type="text" name="device_name" placeholder="Search devices..." value={filters.device_name || ''} onChange={handleChange} className="input text-sm" />
        </div>
      </div>

      <div className="flex justify-between items-center border-t border-[#2d3748] pt-4 mt-4">
        <div className="flex gap-3">
          <button onClick={handleSearch} className="btn-primary">
            <Search className="w-4 h-4" /> Search
          </button>
          <button onClick={handleReset} className="btn-secondary">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
        <button onClick={onExport} className="btn-secondary hover:bg-slate-700">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>
    </div>
  );
}
