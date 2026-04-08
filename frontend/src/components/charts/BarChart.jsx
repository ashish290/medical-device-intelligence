import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6'];

export function BarChart({ data, title }) {
  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-slate-500">No data available</div>;
  }

  // Ensure data doesn't clip
  const longestLabel = Math.max(...data.map(d => (d.name || '').length));
  const leftMargin = Math.min(longestLabel * 6, 120);

  return (
    <div className="h-full flex flex-col">
      {title && <h3 className="text-sm font-medium text-slate-300 mb-4">{title}</h3>}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: leftMargin, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" horizontal={true} vertical={false} />
            <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis 
              type="category" 
              dataKey="name" 
              stroke="#64748b" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              width={leftMargin}
              tickFormatter={(value) => value.length > 20 ? value.substring(0, 17) + '...' : value}
            />
            <Tooltip 
              cursor={{ fill: '#252840' }}
              contentStyle={{ backgroundColor: '#1e2130', borderColor: '#2d3748', borderRadius: '8px', color: '#f1f5f9' }}
              itemStyle={{ color: '#fff' }}
            />
            <Bar dataKey="count" name="Events" radius={[0, 4, 4, 0]} barSize={16}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
