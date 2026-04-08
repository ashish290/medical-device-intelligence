import { PipelineStatus } from '../components/pipeline/PipelineStatus';
import { Database, Zap, ShieldCheck } from 'lucide-react';

export function Pipeline() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-indigo-500/5 border-indigo-500/20">
          <Database className="w-8 h-8 text-indigo-400 mb-3" />
          <h3 className="font-semibold text-slate-200 mb-1">Unified Ingestion</h3>
          <p className="text-sm text-slate-400">Seamlessly connects to standard regulatory JSON/XML APIs globally.</p>
        </div>
        <div className="card bg-purple-500/5 border-purple-500/20">
          <Zap className="w-8 h-8 text-purple-400 mb-3" />
          <h3 className="font-semibold text-slate-200 mb-1">Auto-Normalization</h3>
          <p className="text-sm text-slate-400">Standardizes heterogeneous fields into a single, query-optimized schema.</p>
        </div>
        <div className="card bg-green-500/5 border-green-500/20">
          <ShieldCheck className="w-8 h-8 text-green-400 mb-3" />
          <h3 className="font-semibold text-slate-200 mb-1">Idempotent Delivery</h3>
          <p className="text-sm text-slate-400">SHA256 hashing ensures zero duplicate records across pipeline runs.</p>
        </div>
      </div>

      <PipelineStatus />
    </div>
  );
}
