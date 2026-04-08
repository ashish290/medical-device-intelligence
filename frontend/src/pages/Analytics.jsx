import { useState } from 'react';
import { useInsights } from '../hooks/useInsights';
import { BarChart } from '../components/charts/BarChart';
import { LineChart } from '../components/charts/LineChart';
import { DonutChart } from '../components/charts/DonutChart';
import { Skeleton } from '../components/ui/Skeleton';
import { TrendingUp, PieChart as PieChartIcon } from 'lucide-react';

export function Analytics() {
  const [period, setPeriod] = useState('weekly');
  const { trends, topCompanies, topDevices, severity, loading } = useInsights(period);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <Skeleton className="h-[400px]" />
           <Skeleton className="h-[400px]" />
           <Skeleton className="h-[400px]" />
           <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  // Formatting severity data for DonutChart
  const severityData = Object.entries(severity).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Deep Analytics & Trends</h2>
          <p className="text-slate-400 text-sm">Visualizing aggregate patterns across all regulatory sources.</p>
        </div>
        
        <div className="flex bg-[#252840] p-1 rounded-lg border border-[#2d3748] w-fit">
          <button 
            onClick={() => setPeriod('daily')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${period === 'daily' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Daily (30 days)
          </button>
          <button 
            onClick={() => setPeriod('weekly')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${period === 'weekly' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Weekly (12 weeks)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Trend Volume */}
        <div className="card lg:col-span-2 h-[450px] flex flex-col">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-400" /> Event Volume Over Time
          </h3>
          <div className="flex-1 min-h-0 bg-[#0f1117]/50 rounded-lg p-4 border border-[#2d3748]/50">
            <LineChart data={trends} />
          </div>
        </div>

        {/* Top Companies */}
        <div className="card h-[400px] flex flex-col">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2 mb-4">
             Top 10 Manufacturers
          </h3>
          <div className="flex-1 min-h-0 bg-[#0f1117]/50 rounded-lg p-4 border border-[#2d3748]/50">
             <BarChart data={topCompanies} />
          </div>
        </div>

        {/* Top Devices */}
        <div className="card h-[400px] flex flex-col">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2 mb-4">
            Top 10 Flagged Devices
          </h3>
          <div className="flex-1 min-h-0 bg-[#0f1117]/50 rounded-lg p-4 border border-[#2d3748]/50">
             <BarChart data={topDevices} />
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="card h-[400px] flex flex-col">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2 mb-4">
            <PieChartIcon className="w-5 h-5 text-indigo-400" /> Severity Index
          </h3>
          <div className="flex-1 min-h-0 bg-[#0f1117]/50 rounded-lg p-4 border border-[#2d3748]/50">
             <DonutChart data={severityData} />
          </div>
        </div>

      </div>
    </div>
  );
}
