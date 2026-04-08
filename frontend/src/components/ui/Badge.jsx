import clsx from 'clsx';
import { severityColor } from '../../utils/formatters';

export function Badge({ children, variant = 'gray', className }) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'success': return 'bg-green-500/10 text-green-400 border border-green-500/20';
      case 'danger':  return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'warning': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'info':    return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'indigo':  return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      default:        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <span className={clsx("px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap", getVariantClasses(), className)}>
      {children}
    </span>
  );
}

export function SeverityBadge({ severity, className }) {
  return (
    <span className={clsx("px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap capitalize", severityColor(severity), className)}>
      {severity || 'Unknown'}
    </span>
  );
}
