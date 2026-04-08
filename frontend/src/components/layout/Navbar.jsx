import { Activity, Bell } from 'lucide-react';
import { useSummary } from '../../hooks/useSummary';

export function Navbar() {
  const { summary } = useSummary();

  return (
    <header className="h-16 bg-[#1e2130] border-b border-[#2d3748] sticky top-0 z-40">
      <div className="h-full px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg">
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-lg hidden sm:block tracking-tight">MedDevice Intel</h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-500/10 border border-slate-500/20">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs font-medium text-slate-300">System Online</span>
          </div>
          
          <div className="hidden md:flex items-center gap-4 text-xs font-medium border-r border-[#2d3748] pr-6">
            <div className="flex flex-col text-right">
              <span className="text-slate-500">Total Events</span>
              <span className="text-slate-200">{summary?.total_events?.toLocaleString() || '...'}</span>
            </div>
            <div className="w-px h-8 bg-[#2d3748]"></div>
            <div className="flex flex-col text-right">
              <span className="text-slate-500">Last Synced</span>
              <span className="text-slate-200">
                {summary?.last_updated ? new Date(summary.last_updated).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
              </span>
            </div>
          </div>
          
          <button className="text-slate-400 hover:text-white transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 border-2 border-[#1e2130]"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
