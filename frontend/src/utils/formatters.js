export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
}

export function formatNumber(n) {
  if (n === undefined || n === null) return '0';
  return Number(n).toLocaleString();
}

export function truncate(str, n = 50) {
  if (!str) return '—';
  return str.length > n ? str.substring(0, n) + '...' : str;
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function eventTypeLabel(type) {
  switch (type) {
    case 'recall': return 'Recall';
    case 'adverse_event': return 'Adverse Event';
    case 'safety_alert': return 'Safety Alert';
    default: return type ? capitalize(type.replace(/_/g, ' ')) : 'Unknown';
  }
}

export function severityColor(sev) {
  switch (sev?.toLowerCase()) {
    case 'high': return 'text-red-400 bg-red-500/10 border border-red-500/20';
    case 'medium': return 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20';
    case 'low': return 'text-green-400 bg-green-500/10 border border-green-500/20';
    default: return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
  }
}
