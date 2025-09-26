import React, { useContext } from "react";
import {
  Edit3,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  MoreHorizontal,
} from "lucide-react";
import ColumnEditor from "./ColumnEditor";
import { BoardContext } from "../../utils/context/BoardContext";

const ColumnHeader = ({ index, column }) => {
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

  // Safe index checking
  const canMoveLeft = index > 0;
  const canMoveRight = index < columns.length - 1;
  const columnsLength = columns?.length || 0;



  return (
    <div
      className="mb-4"
      onMouseEnter={() => setHoveredColumn(column.id)}
      onMouseLeave={() => setHoveredColumn(null)}
    >
      <div className="flex items-center justify-between">
        {/* ===== Column Title & Task Count ===== */}
        <div className="flex items-center gap-3">
          {editingColumn === column.id ? (
            <ColumnEditor
              column={column}
              onSave={updateColumn}
              onCancel={() => setEditingColumn(null)}
            />
          ) : (
            <>
              <h3
                className="font-semibold text-gray-700 text-sm tracking-wide cursor-pointer"
                onClick={() => setEditingColumn(column.id)}
              >
                <div className="flex items-center gap-3 group">
                  <span className="text-gray-900 font-bold">{column.name}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                    <Edit3 className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                  </span>
                </div>
              </h3>
              <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-medium">
                {column.tasks?.length || 0}
              </span>
              {column.name.toLowerCase() === "done" && (
                <CheckSquare className="w-4 h-4 text-green-600" />
              )}
            </>
          )}
        </div>

        {/* ===== Column Menu ===== */}
        <div className="relative">
          <button
            onClick={() =>
              setActiveMenu(activeMenu === column.id ? null : column.id)
            }
            className={`p-1 rounded hover:bg-gray-100 transition-all duration-200 ${
              hoveredColumn === column.id || activeMenu === column.id
                ? "opacity-100 visible"
                : "opacity-0 invisible"
            }`}
          >
            <MoreHorizontal className="w-4 h-4 text-gray-500" />
          </button>

          {activeMenu === column.id && (
            <div
              ref={menuRef}
              className="absolute right-0 top-8 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
            >
              {/* Edit Column */}
              <button
                onClick={() => {
                  setEditingColumn(column.id);
                  setActiveMenu(null);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
              >
                <Edit3 className="w-4 h-4" />
                Edit Column
              </button>

              {/* Move Left - Fixed condition */}
              {canMoveLeft && (
                <button
                  onClick={() => {
                    moveColumn(column.id, -1);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Move Left
                </button>
              )}

              {/* Move Right - Fixed condition */}
              {canMoveRight && (
                <button
                  onClick={() => {
                    moveColumn(column.id, 1);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
                >
                  <ArrowRight className="w-4 h-4" />
                  Move Right
                </button>
              )}

              {/* Delete Column */}
              <button
                onClick={() => {
                  deleteColumn(column.id, column.name);
                  setActiveMenu(null);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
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