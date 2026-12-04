export default function CBPagination({ page, total, limit, onPageChange }) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;
  const from = (page - 1) * limit + 1;
  const to   = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-outline-variant">
      <span className="font-body text-body-sm text-muted-grey">{from}–{to} of {total}</span>
      <div className="flex gap-1">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}
          className="cb-btn-icon w-8 h-8 disabled:opacity-40 disabled:cursor-not-allowed">
          <span className="material-symbols-outlined text-body-md">chevron_left</span>
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
          return (
            <button key={p} onClick={() => onPageChange(p)}
              className={`w-8 h-8 rounded-full font-label text-label-md transition-colors duration-state-change
                ${p === page ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-primary-container'}`}>
              {p}
            </button>
          );
        })}
        <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}
          className="cb-btn-icon w-8 h-8 disabled:opacity-40 disabled:cursor-not-allowed">
          <span className="material-symbols-outlined text-body-md">chevron_right</span>
        </button>
      </div>
    </div>
  );
}
