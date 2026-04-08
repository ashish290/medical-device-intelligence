import { motion } from 'framer-motion';
import { formatNumber } from '../../utils/formatters';

export function StatCard({ title, value, icon: Icon, trend, color = 'indigo' }) {
  const colorMap = {
    indigo: 'from-indigo-500/20 to-indigo-500/0 text-indigo-400',
    blue: 'from-blue-500/20 to-blue-500/0 text-blue-400',
    green: 'from-green-500/20 to-green-500/0 text-green-400',
    red: 'from-red-500/20 to-red-500/0 text-red-400',
    yellow: 'from-yellow-500/20 to-yellow-500/0 text-yellow-400',
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card relative overflow-hidden group"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${colorMap[color]} blur-2xl opacity-50 transition-opacity group-hover:opacity-100`} />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
        {Icon && <Icon className={`w-5 h-5 ${colorMap[color].split(' ').pop()}`} />}
      </div>
      
      <div className="flex items-baseline gap-2 relative z-10">
        <motion.div 
          key={value}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-3xl font-bold text-white tracking-tight"
        >
          {formatNumber(value)}
        </motion.div>
        
        {trend && (
          <div className={`text-xs font-medium flex items-center ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
    </motion.div>
  );
}
