import { useState } from 'react';
import { useEvents } from '../hooks/useEvents';
import { useStore } from '../store/useStore';
import { exportCSV } from '../utils/exportCSV';
import { api } from '../api';

import { FilterBar } from '../components/ui/FilterBar';
import { Table } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';
import { Badge, SeverityBadge } from '../components/ui/Badge';
import { formatDate, truncate, eventTypeLabel } from '../utils/formatters';
import { FileText, Building2, MapPin, Database, Hash, Calendar, AlertTriangle } from 'lucide-react';

export function EventsExplorer() {
  const { events, pagination, loading, fetchEvents } = useEvents();
  const { filters, setFilters } = useStore();
  
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const handlePageChange = (newPage) => {
    setFilters({ page: newPage });
  };

  const handleExport = () => {
    exportCSV(events);
  };

  const handleRowClick = async (row) => {
    setIsModalOpen(true);
    setModalLoading(true);
    try {
      const fullEvent = await api.getEvent(row.id);
      setSelectedEvent(fullEvent);
    } catch (e) {
      console.error(e);
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    { header: 'Date', accessor: 'event_date', render: (row) => <span className="text-slate-400">{formatDate(row.event_date)}</span> },
    { header: 'Device', accessor: 'device_name', render: (row) => <span className="font-medium text-slate-200">{truncate(row.device_name, 30)}</span> },
    { header: 'Company', accessor: 'company_name', render: (row) => <span className="text-slate-300">{truncate(row.company_name, 25)}</span> },
    { header: 'Type', render: (row) => <Badge variant="indigo">{eventTypeLabel(row.event_type)}</Badge> },
    { header: 'Severity', render: (row) => <SeverityBadge severity={row.severity} /> },
    { header: 'Source', render: (row) => <span className="flex items-center gap-1.5"><Database className="w-3 h-3 text-slate-500"/> {row.source_name}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Intelligence Database</h2>
        <p className="text-slate-400 text-sm">Filter, search, and export normalized regulatory events.</p>
      </div>

      <FilterBar onSearch={fetchEvents} onExport={handleExport} />

      <div className="flex justify-between items-center px-1 mb-2">
        <span className="text-sm font-medium text-slate-400">
          Showing page {pagination.page} of {pagination.total_pages} ({pagination.total.toLocaleString()} total events)
        </span>
      </div>

      <Table 
        columns={columns} 
        data={events} 
        loading={loading} 
        onRowClick={handleRowClick}
        emptyText="No events found matching current filters."
      />

      <Pagination 
        page={pagination.page} 
        totalPages={pagination.total_pages} 
        onPageChange={handlePageChange} 
      />

      {/* Detail Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Event Intelligence Report">
        {modalLoading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 animate-pulse">Retrieving full dossier...</div>
        ) : selectedEvent ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Building2 className="w-4 h-4"/> Manufacturer</span>
                  <span className="text-lg font-medium text-slate-200">{selectedEvent.company_name}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Device / Product</span>
                  <span className="text-slate-200">{selectedEvent.device_name}</span>
                </div>
                <div className="flex gap-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Calendar className="w-4 h-4"/> Event Date</span>
                    <span className="text-slate-200">{formatDate(selectedEvent.event_date)}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><MapPin className="w-4 h-4"/> Jurisdiction</span>
                    <span className="text-slate-200">{selectedEvent.country}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 bg-[#252840]/30 p-5 rounded-xl border border-[#2d3748]">
                 <div className="flex items-center justify-between pb-3 border-b border-[#2d3748]">
                    <span className="text-sm font-semibold text-slate-400">Classification</span>
                    <Badge variant="indigo">{eventTypeLabel(selectedEvent.event_type)}</Badge>
                 </div>
                 <div className="flex items-center justify-between pb-3 border-b border-[#2d3748]">
                    <span className="text-sm font-semibold text-slate-400">Risk Severity</span>
                    <SeverityBadge severity={selectedEvent.severity} />
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-400 flex items-center gap-1.5"><Database className="w-4 h-4"/> Source Authority</span>
                    <span className="font-mono text-sm tracking-wide text-indigo-300">{selectedEvent.source_name}</span>
                 </div>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><FileText className="w-4 h-4"/> Narrative / Description</span>
              <div className="bg-[#0f1117] p-5 rounded-xl border border-[#2d3748] text-sm text-slate-300 leading-relaxed max-h-60 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                {selectedEvent.description || 'No detailed narrative provided by source.'}
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Hash className="w-4 h-4"/> Technical Metadata & Raw Context</span>
              <div className="bg-[#0f1117] p-4 rounded-xl border border-[#2d3748] text-xs font-mono text-slate-400 overflow-x-auto">
                <div className="mb-3 text-slate-500">Hash ID: {selectedEvent.unique_hash}</div>
                <pre>{JSON.stringify(selectedEvent.raw_data, null, 2)}</pre>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-red-400">Failed to load event data.</div>
        )}
      </Modal>
    </div>
  );
}
