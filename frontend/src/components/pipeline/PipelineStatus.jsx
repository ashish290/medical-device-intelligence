import { Play, CheckCircle2, XCircle, Clock, Database, RefreshCw } from 'lucide-react';
import { usePipeline } from '../../hooks/usePipeline';
import { formatDateTime } from '../../utils/formatters';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export function PipelineStatus() {
  const { runs, isRunning, loading, triggering, triggerPipeline } = usePipeline();

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-400" />;
      case 'running': return <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />;
      default: return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Pipeline Orchestration</h2>
          <p className="text-slate-400 text-sm">Monitor and trigger data ingestion workflows</p>
        </div>
        <button 
          onClick={triggerPipeline} 
          disabled={isRunning || triggering}
          className="btn-primary"
        >
          {triggering || isRunning ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Processing...</>
          ) : (
            <><Play className="w-4 h-4" /> Trigger Manual Run</>
          )}
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-[#2d3748] bg-[#252840]/50 flex items-center justify-between">
          <h3 className="font-medium text-slate-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-400" /> Recent Executions
          </h3>
          {isRunning && <span className="flex items-center gap-2 text-xs font-medium text-indigo-400"><span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span> Pipeline Active</span>}
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading pipeline history...</div>
        ) : runs.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No pipeline executions found.</div>
        ) : (
          <div className="divide-y divide-[#2d3748]">
            {runs.map((run, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={run.id} 
                className="p-4 hover:bg-[#252840] transition-colors flex flex-col md:flex-row gap-4 md:items-center justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">{getStatusIcon(run.status)}</div>
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-slate-200 capitalize">{run.source} Sync</span>
                      <span className={clsx(
                        "text-[10px] uppercase font-bold px-2 py-0.5 rounded border tracking-wider",
                        run.status === 'success' ? "bg-green-500/10 text-green-400 border-green-500/20" :
                        run.status === 'failed' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                        run.status === 'running' ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                        "bg-slate-500/10 text-slate-400 border-slate-500/20"
                      )}>
                        {run.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Started: {formatDateTime(run.started_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {run.status === 'success' ? (
                  <div className="grid grid-cols-3 gap-6 text-sm text-center bg-[#0f1117] px-6 py-2 rounded-lg border border-[#2d3748]">
                    <div>
                      <span className="block text-slate-500 text-xs mb-1">Fetched</span>
                      <span className="font-medium text-slate-200">{run.records_fetched || 0}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 text-xs mb-1">Inserted</span>
                      <span className="font-medium text-green-400">{run.records_inserted || 0}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 text-xs mb-1">Skipped</span>
                      <span className="font-medium text-slate-400">{run.records_skipped || 0}</span>
                    </div>
                  </div>
                ) : run.status === 'failed' ? (
                  <div className="text-sm border border-red-500/20 bg-red-500/5 text-red-400/80 px-4 py-2 rounded-lg max-w-md">
                    {run.error_message || 'Unknown error occurred'}
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                    Processing batch records...
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
