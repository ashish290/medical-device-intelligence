import { formatDate, eventTypeLabel } from './formatters';

export function exportCSV(events, filename = `events-export-${new Date().toISOString().split('T')[0]}.csv`) {
  if (!events || events.length === 0) return;

  const headers = ['Device Name', 'Company', 'Event Type', 'Severity', 'Country', 'Source', 'Date', 'Description'];
  
  const rows = events.map(e => [
    `"${(e.device_name || '').replace(/"/g, '""')}"`,
    `"${(e.company_name || '').replace(/"/g, '""')}"`,
    eventTypeLabel(e.event_type),
    e.severity,
    e.country,
    e.source_name,
    formatDate(e.event_date),
    `"${(e.description || '').replace(/"/g, '""').substring(0, 500)}"`
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
