import React from "react";

/**
 * Reusable Pagination Component
 *
 * @prop {number}   currentPage
 * @prop {number}   totalPages
 * @prop {number}   totalItems     - total record count
 * @prop {number}   itemsPerPage
 * @prop {number}   visibleCount   - how many rows are shown right now
 * @prop {Function} onPageChange   - (page: number) => void
 */
const Pagination = ({
  currentPage,
  totalPages,
  totalItems = 0,
  itemsPerPage = 5,
  visibleCount,
  onPageChange,
}: any) => {
  if (totalItems === 0 || totalPages <= 1) return null;

  const from = (currentPage - 1) * itemsPerPage + 1;
  const to = from + (visibleCount ?? itemsPerPage) - 1;

  // Show at most 5 page buttons around current page
  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: any[] = [];
    if (currentPage > 3) pages.push(1, "…");
    for (
      let i = Math.max(1, currentPage - 2);
      i <= Math.min(totalPages, currentPage + 2);
      i++
    ) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("…", totalPages);
    return pages;
  };

  const btnBase =
    "px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed";
  const btnIdle =
    "bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600";
  const btnActive =
    "bg-blue-600 border-transparent text-white shadow-sm";

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm select-none mt-3">
      {/* Count label */}
      <span className="text-xs font-medium text-slate-400">
        Showing{" "}
        <span className="text-slate-700 font-bold">{from}</span>–
        <span className="text-slate-700 font-bold">{Math.min(to, totalItems)}</span>{" "}
        of <span className="text-slate-700 font-bold">{totalItems}</span>
      </span>

      {/* Buttons */}
      <div className="flex gap-1.5 flex-wrap justify-center">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`${btnBase} ${btnIdle}`}
        >
          ← Prev
        </button>

        {getPages().map((p, i) =>
          p === "…" ? (
            <span key={`ellipsis-${i}`} className="px-2 py-1.5 text-xs text-slate-400 font-bold">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`${btnBase} ${currentPage === p ? btnActive : btnIdle}`}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`${btnBase} ${btnIdle}`}
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default Pagination;