import React, { useContext } from "react";
import {
  Edit3,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  MoreHorizontal,
} from "lucide-react";
import ColumnEditor from "@/features/board/components/ColumnEditor";
import { BoardContext } from "@/features/board/context/BoardContext";

const ColumnHeader = ({ index, column }: any) => {
  const {
    columns,
    editingColumn,
    setEditingColumn,
    hoveredColumn,
    setHoveredColumn,
    activeMenu,
    setActiveMenu,
    updateColumn,
    moveColumn,
    deleteColumn,
    menuRef,
  } = useContext(BoardContext);

  if (!column || !columns) return null;

  const canMoveLeft = index > 0;
  const canMoveRight = index < columns.length - 1;

  return (
    <div
      className="mb-4"
      onMouseEnter={() => setHoveredColumn(column.id)}
      onMouseLeave={() => setHoveredColumn(null)}
    >
      <div className="flex items-center justify-between">
        {/* Column Title & Task Count */}
        <div className="flex items-center gap-2">
          {editingColumn === column.id ? (
            <ColumnEditor
              column={column}
              onSave={updateColumn}
              onCancel={() => setEditingColumn(null)}
            />
          ) : (
            <>
              <h3
                className="text-xs font-black text-slate-700 uppercase tracking-wider cursor-pointer"
                onClick={() => setEditingColumn(column.id)}
              >
                <div className="flex items-center gap-2 group">
                  <span className="text-slate-800">{column.name}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Edit3 className="w-3 h-3 text-slate-400 hover:text-blue-600" />
                  </span>
                </div>
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200/80">
                {column.tasks?.length || 0}
              </span>
              {column.name.toLowerCase() === "done" && (
                <CheckSquare className="w-3.5 h-3.5 text-green-600" />
              )}
            </>
          )}
        </div>

        {/* Column Menu */}
        <div className="relative">
          <button
            onClick={() =>
              setActiveMenu(activeMenu === column.id ? null : column.id)
            }
            className={`w-6 h-6 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition ${
              hoveredColumn === column.id || activeMenu === column.id
                ? "opacity-100 visible"
                : "opacity-0 invisible"
            }`}
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {activeMenu === column.id && (
            <div
              ref={menuRef}
              className="absolute right-0 top-8 w-44 bg-white border border-slate-200/80 rounded-xl shadow-xl z-50 overflow-hidden"
            >
              <button
                onClick={() => {
                  setEditingColumn(column.id);
                  setActiveMenu(null);
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Column
              </button>

              {canMoveLeft && (
                <button
                  onClick={() => {
                    moveColumn(column.id, -1);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Move Left
                </button>
              )}

              {canMoveRight && (
                <button
                  onClick={() => {
                    moveColumn(column.id, 1);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  Move Right
                </button>
              )}

              <div className="border-t border-slate-100" />

              <button
                onClick={() => {
                  deleteColumn(column.id, column.name);
                  setActiveMenu(null);
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-left text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Column
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ColumnHeader;