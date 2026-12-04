import React from "react";
import { Link } from "react-router-dom";

const Table = ({
  columns = [],
  data = [],
  currentPage = 1,
  totalPages = 1,
  totalItems = 0, // Total items from backend response
  itemsPerPage = 5,
  onPageChange,
  actions = [],
  onStatusToggle,
  emptyMessage = "No records found.",
  loading = false,
}: any) => {
  // Safe item counter calculations
  const totalRecords = totalItems || data.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  
  // Calculate exact tracking info bounds matching your design reference
  const entriesLabel = `Showing ${data.length} out of ${totalRecords} entries`;

  // Sliding item pagination generation (up to 5 buttons wrapped safely)
  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: any[] = [];
    if (currentPage > 3) pages.push(1, "…");
    for (
      let i = Math.max(1, currentPage - 2);
      i <= Math.min(totalPages, currentPage + 2);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("…", totalPages);
    return pages;
  };

  return (
    <>
      {/* Table Container Matrix Frame */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-sm mb-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            {/* Table Header Section */}
            <thead>
              <tr className="bg-neutral-50/60 border-b border-neutral-200/80">
                <th className="px-5 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider whitespace-nowrap w-12">
                  Sr no.
                </th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-5 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider whitespace-nowrap ${
                      col.width ? `w-${col.width}` : ""
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
                {actions.length > 0 && (
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider whitespace-nowrap">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            {/* Table Body Section */}
            <tbody>
              {!loading && data.length > 0 ? (
                data.map((row, index) => (
                  <tr
                    key={row.id || index}
                    className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/40 transition-colors duration-150"
                  >
                    <td className="px-5 py-3.5 text-xs font-bold text-neutral-400">
                      {String(startIndex + index + 1).padStart(2, "0")}
                    </td>

                    {columns.map((col) => (
                      <td
                        key={`${row.id || index}-${col.key}`}
                        className={`px-5 py-3.5 text-neutral-600 text-[13px] font-medium ${
                          col.align === "center" ? "text-center" : ""
                        }`}
                      >
                        {col.render ? col.render(row, row[col.key]) : row[col.key]}
                      </td>
                    ))}

                    {/* Actions Column */}
                    {actions.length > 0 && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {actions.map((action, idx) => {
                            const linkBaseClass = `w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 border text-xs ${
                              action.className ||
                              "bg-white border-neutral-200 text-neutral-400 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/50"
                            }`;

                            if (action.link) {
                              return (
                                <Link
                                  key={idx}
                                  to={action.link(row)}
                                  className={linkBaseClass}
                                  title={action.label}
                                >
                                  <div className="w-3.5 h-3.5 flex items-center justify-center">
                                    {action.icon}
                                  </div>
                                </Link>
                              );
                            }

                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => action.onClick(row)}
                                className={linkBaseClass}
                                title={action.label}
                              >
                                <div className="w-3.5 h-3.5 flex items-center justify-center">
                                  {action.icon}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length + (actions.length > 0 ? 2 : 1)}
                    className="px-5 py-16 text-center text-xs font-semibold text-neutral-400 bg-white"
                  >
                    {loading ? (
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-5 h-5 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
                        <span className="text-neutral-400 font-medium tracking-wide">Loading system logs...</span>
                      </div>
                    ) : (
                      emptyMessage
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modernized Corporate Pagination Shell */}
      {!loading && data.length > 0 && totalPages > 1 && onPageChange && (
        <div className="bg-white border border-neutral-200/80 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm select-none mt-3">
          {/* Formatted Text Summary Matching Reference */}
          <span className="text-sm font-medium text-neutral-600">
            {entriesLabel}
          </span>

          {/* Action Control Button Core Layout */}
          <div className="flex gap-1.5 flex-wrap justify-center items-center">
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg border text-xs font-semibold bg-white border-neutral-200 text-neutral-600 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Previous
            </button>

            {getPages().map((p, i) =>
              p === "…" ? (
                <span key={`ellipsis-${i}`} className="px-2 py-1.5 text-xs text-neutral-400 font-bold">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all duration-150 ${
                    currentPage === p
                      ? "bg-blue-600 border-transparent text-white shadow-sm"
                      : "bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300 hover:bg-neutral-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg border text-xs font-semibold bg-white border-neutral-200 text-neutral-600 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Table;