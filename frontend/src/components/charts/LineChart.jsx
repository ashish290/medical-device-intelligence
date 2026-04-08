import { ResponsiveContainer, LineChart as RechartsLineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function LineChart({ data, title }) {
  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-slate-500">No data available</div>;
  }

  // Format data for Recharts: array of objects { label, count }
  const chartData = data.labels?.map((label, idx) => ({
    label,
    count: data.counts[idx]
  })) || [];

  return (
    <div className="h-full flex flex-col">
      {title && <h3 className="text-sm font-medium text-slate-300 mb-4">{title}</h3>}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e2130', borderColor: '#2d3748', borderRadius: '8px', color: '#f1f5f9' }}
              itemStyle={{ color: '#818cf8' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
            />
            <Line 
              type="monotone" 
              dataKey="count" 
              name="Events"
              stroke="#6366f1" 
              strokeWidth={3}
              dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#818cf8', strokeWidth: 0 }}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
