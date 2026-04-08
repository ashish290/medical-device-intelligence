import { Skeleton } from './Skeleton';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export function Table({ columns, data, loading, onRowClick, emptyText = 'No data available' }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#2d3748] bg-[#1e2130]">
      <table className="w-full text-left text-sm text-slate-300">
        <thead className="text-xs text-slate-400 uppercase bg-[#252840] border-b border-[#2d3748]">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="px-4 py-3 font-medium whitespace-nowrap">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#2d3748]">
          {loading ? (
            Array(5).fill(0).map((_, i) => (
              <tr key={i}>
                {columns.map((_, j) => (
                  <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500">
                <div className="flex flex-col items-center justify-center">
                  <span className="text-3xl mb-2">🔍</span>
                  <p>{emptyText}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <motion.tr 
                key={row.id || i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: i * 0.02 }}
                onClick={() => onRowClick && onRowClick(row)}
                className={clsx(
                  "hover:bg-[#252840] transition-colors", 
                  onRowClick && "cursor-pointer"
                )}
              >
                {columns.map((col, j) => (
                  <td key={j} className="px-4 py-3">
                    {col.accessor ? row[col.accessor] : col.render ? col.render(row) : null}
                  </td>
                ))}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
