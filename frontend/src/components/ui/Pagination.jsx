import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const renderPages = () => {
    const pages = [];
    const maxVisible = 5;
    
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
      pages.push(
        <button key="1" onClick={() => onPageChange(1)} className="px-3 py-1 rounded bg-[#252840] hover:bg-[#2d3748] text-slate-300">1</button>
      );
      if (start > 2) {
        pages.push(<span key="dots1" className="px-2 text-slate-500"><MoreHorizontal className="w-4 h-4" /></span>);
      }
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button 
          key={i} 
          onClick={() => onPageChange(i)} 
          className={`px-3 py-1 rounded ${page === i ? 'bg-indigo-500 text-white' : 'bg-[#252840] hover:bg-[#2d3748] text-slate-300'}`}
        >
          {i}
        </button>
      );
    }

    if (end < totalPages) {
      if (end < totalPages - 1) {
        pages.push(<span key="dots2" className="px-2 text-slate-500"><MoreHorizontal className="w-4 h-4" /></span>);
      }
      pages.push(
        <button key={totalPages} onClick={() => onPageChange(totalPages)} className="px-3 py-1 rounded bg-[#252840] hover:bg-[#2d3748] text-slate-300">{totalPages}</button>
      );
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-center space-x-2 mt-4 text-sm">
      <button 
        disabled={page === 1} 
        onClick={() => onPageChange(page - 1)}
        className="p-1 rounded bg-[#252840] hover:bg-[#2d3748] text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      
      {renderPages()}

      <button 
        disabled={page === totalPages} 
        onClick={() => onPageChange(page + 1)}
        className="p-1 rounded bg-[#252840] hover:bg-[#2d3748] text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
