import React, { useState, useRef } from "react";
import {
  Edit3,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  MoreHorizontal,
} from "lucide-react";

// Dummy editor
const ColumnEditor = ({ column, onSave, onCancel }) => {
  const [name, setName] = useState(column.name);

  return (
    <div className="flex items-center gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="px-2 py-1 border rounded text-sm"
      />
      <button
        onClick={() => onSave(column.id, name)}
        className="text-blue-600 text-sm"
      >
        Save
      </button>
      <button onClick={onCancel} className="text-gray-500 text-sm">
        Cancel
      </button>
    </div>
  );
};

const ColumnHeader = () => {
  // Dummy columns
  const [columns, setColumns] = useState([
    { id: 1, name: "TODO", tasks: [{ id: 1 }, { id: 2 }] },
    { id: 2, name: "IN PROGRESS", tasks: [{ id: 3 }] },
    { id: 3, name: "DONE", tasks: [{ id: 4 }, { id: 5 }, { id: 6 }] },
  ]);

  const [editingColumn, setEditingColumn] = useState(null);
  const [hoveredColumn, setHoveredColumn] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const menuRef = useRef();

  const updateColumn = (id, newName) => {
    setColumns((cols) =>
      cols.map((col) => (col.id === id ? { ...col, name: newName } : col))
    );
    setEditingColumn(null);
  };

  const moveColumn = (id, direction) => {
    const index = columns.findIndex((col) => col.id === id);
    if (index < 0) return;
    const newColumns = [...columns];
    const [moved] = newColumns.splice(index, 1);
    newColumns.splice(index + direction, 0, moved);
    setColumns(newColumns);
  };

  const deleteColumn = (id, name) => {
    setColumns((cols) => cols.filter((col) => col.id !== id));
    alert(`Deleted column: ${name}`);
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {columns.map((column, index) => (
        <div
          key={column.id}
          className="mb-6"
          onMouseEnter={() => setHoveredColumn(column.id)}
          onMouseLeave={() => setHoveredColumn(null)}
        >
          <div className="flex items-center justify-between">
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
                      <span className="text-gray-900 font-bold">
                        {column.name}
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                        <Edit3 className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                      </span>
                    </div>
                  </h3>
                  <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-medium">
                    {column.tasks.length}
                  </span>
                  {column.name === "DONE" && (
                    <CheckSquare className="w-4 h-4 text-green-600" />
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

                  {index > 0 && (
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

                  {index < columns.length - 1 && (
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
      ))}
    </div>
  );
};

export default ColumnHeader;
