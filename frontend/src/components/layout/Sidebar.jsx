import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Database, PieChart as PieChartIcon, Search, Activity, Settings } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/explorer', label: 'Data Explorer', icon: Database },
  { path: '/analytics', label: 'Analytics', icon: PieChartIcon },
  { path: '/ai-search', label: 'AI Search', icon: Search },
  { path: '/pipeline', label: 'Pipeline Status', icon: Activity },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-[#1e2130] border-r border-[#2d3748] h-[calc(100vh-64px)] sticky top-16 hidden md:flex flex-col">
      <div className="flex-1 py-6 px-4 flex flex-col gap-2">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Main Menu
        </div>
        
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
              isActive 
                ? "bg-indigo-500/10 text-indigo-400" 
                : "text-slate-400 hover:text-slate-200 hover:bg-[#252840]"
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon className={clsx("w-5 h-5", isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-400")} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
      
      <div className="p-4 border-t border-[#2d3748]">
        <button className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-[#252840] transition-colors">
          <Settings className="w-5 h-5 text-slate-500" />
          Settings
        </button>
      </div>
    </aside>
  );
}
