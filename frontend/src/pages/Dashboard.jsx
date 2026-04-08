import { Activity, AlertTriangle, AlertOctagon, TrendingUp } from 'lucide-react';
import { useSummary } from '../hooks/useSummary';
import { StatCard } from '../components/ui/StatCard';
import { LineChart } from '../components/charts/LineChart';
import { Skeleton } from '../components/ui/Skeleton';

export function Dashboard() {
  const { summary, loading } = useSummary();

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  // Calculate some derived stats
  const highSeverity = summary?.by_severity?.high || 0;
  const recalls = summary?.by_type?.recall || 0;
  
  // Fake trend data for demo (in reality, compute from historical)
  const totalTrend = 12.5; 
  const riskTrend = -4.2;

  // Format chart data
  const trendData = summary?.daily_trends || { labels: [], counts: [] };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Global Operations Overview</h2>
        <p className="text-slate-400">Real-time monitoring of medical device regulatory events</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Monitored Events" 
          value={summary?.total_events} 
          icon={Activity} 
          trend={totalTrend}
          color="indigo"
        />
        <StatCard 
          title="Critical Severity" 
          value={highSeverity} 
          icon={AlertOctagon} 
          trend={riskTrend}
          color="red"
        />
        <StatCard 
          title="Active Recalls" 
          value={recalls} 
          icon={AlertTriangle} 
          color="yellow"
        />
        <StatCard 
          title="Data Sources" 
          value={Object.keys(summary?.by_source || {}).length} 
          icon={TrendingUp} 
          color="green"
        />
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" /> Event Volume (30 Days)
            </h3>
          </div>
          <div className="flex-1 h-72 min-h-[300px]">
            <LineChart data={trendData} />
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-slate-100 mb-6 border-b border-[#2d3748] pb-4">Top Manufacturers by Volume</h3>
          <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {summary?.top_companies?.map((company, i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="flex items-center gap-3 truncate pr-4">
                  <span className="text-xs font-mono text-slate-500 w-4">{i + 1}.</span>
                  <span className="text-sm font-medium text-slate-300 truncate" title={company.name}>{company.name}</span>
                </div>
                <span className="text-xs font-semibold bg-[#252840] px-2 py-1 rounded text-indigo-400">
                  {company.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
