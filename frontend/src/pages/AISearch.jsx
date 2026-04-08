import { useState, useRef, useEffect } from 'react';
import { api } from '../api';
import { Search, Sparkles, AlertCircle, Send, Loader2 } from 'lucide-react';
import { Table } from '../components/ui/Table';
import { Badge, SeverityBadge } from '../components/ui/Badge';
import { formatDate, truncate, eventTypeLabel } from '../utils/formatters';

export function AISearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await api.nlQuery(query);
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Date', accessor: 'event_date', render: (row) => <span className="text-slate-400">{formatDate(row.event_date)}</span> },
    { header: 'Device', accessor: 'device_name', render: (row) => <span className="font-medium text-slate-200">{truncate(row.device_name, 30)}</span> },
    { header: 'Company', accessor: 'company_name', render: (row) => <span className="text-slate-300">{truncate(row.company_name, 25)}</span> },
    { header: 'Type', render: (row) => <Badge variant="indigo">{eventTypeLabel(row.event_type)}</Badge> },
    { header: 'Severity', render: (row) => <SeverityBadge severity={row.severity} /> },
  ];

  const suggestionChips = [
    "Recalls by Medtronic in 2023",
    "High severity adverse events in India",
    "Pulse Oximeter safety alerts over the last year",
    "All events related to pacemakers"
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
       <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
          <Sparkles className="w-8 h-8 text-indigo-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">AI-Powered Intelligence</h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Query the entire medical device regulatory database using natural language. 
          Powered by Claude 3.5 Sonnet to translate your questions into structured insights.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative z-10 group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-xl transition-all duration-300 opacity-0 group-hover:opacity-100 rounded-2xl"></div>
        <div className="relative flex items-center bg-[#1e2130] border border-[#2d3748] focus-within:border-indigo-500 rounded-2xl shadow-xl transition-colors overflow-hidden">
          <div className="pl-6 text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything... e.g. 'Show me all critical recalls from USFDA in 2023'"
            className="flex-1 bg-transparent border-none text-slate-100 text-lg py-5 px-4 focus:outline-none focus:ring-0 placeholder:text-slate-600"
          />
          <button 
            type="submit" 
            disabled={loading || !query.trim()}
            className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-700 disabled:text-slate-500 text-white p-3 rounded-xl mr-3 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
          </button>
        </div>
      </form>

      {!results && !loading && !error && (
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {suggestionChips.map((chip, i) => (
            <button 
              key={i} 
              onClick={() => { setQuery(chip); }}
              className="text-xs bg-[#252840] hover:bg-[#2d3748] text-slate-400 border border-[#2d3748] px-3 py-1.5 rounded-full transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center animate-in fade-in zoom-in-95 duration-200">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <h3 className="text-red-400 font-semibold mb-1">Query Failed</h3>
          <p className="text-red-400/80 text-sm max-w-md mx-auto">{error}</p>
        </div>
      )}

      {results && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
          
          <div className="card bg-[#0f1117] border-indigo-500/20">
            <h3 className="text-sm font-semibold text-indigo-400 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> AI Interpretation
            </h3>
            <div className="text-xs font-mono text-slate-300 bg-[#1e2130] p-4 rounded-lg border border-[#2d3748] overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(results.understood_as, null, 2)}
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
             <h3 className="text-lg font-bold text-slate-100">Results</h3>
             <Badge variant="indigo">{results.total} found</Badge>
          </div>

          <Table 
            columns={columns} 
            data={results.events} 
            loading={false} 
            emptyText="The AI understood your query but found no matching records."
          />
        </div>
      )}
    </div>
  );
}
