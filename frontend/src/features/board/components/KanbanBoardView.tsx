// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useContext } from "react";
import { Plus } from "lucide-react";
import { BoardContext } from "@/features/board/context/BoardContext";
import InlineColumnInput from "@/features/board/components/InlineColumnInput";
import KanbanColumn from "@/features/board/components/KanbanColumn";

const KanbanBoardView = ({ tasks }: any) => {
  const {
    columns,
    editingColumn,
    setEditingColumn,
    hoveredColumn,
    setHoveredColumn,
    activeMenu,
    setActiveMenu,
    updateColumn,
    moveTask,
    deleteColumn,
    addTask,
    deleteTask,
    isAddingTask,
    setIsAddingTask,
    isAddColumnOpen,
    setIsAddColumnOpen,
    addColumn,
    taskModal,
    setTaskModal,
  } = useContext(BoardContext);

  return (
    <div className="p-4 lg:p-6">
      <div className="flex gap-4 lg:gap-5 overflow-x-auto pb-2">
        {/* Columns */}
        {columns.map((column, index) => (
          <KanbanColumn
            key={column.id}
            column={column}
            index={index}
            setTaskModal={setTaskModal}
            tasks={tasks}
          />
        ))}

        {/* Add Column */}
         {/* Add Column */}
        <div className="flex-shrink-0 w-64 lg:w-80">
          {isAddColumnOpen ? (
            <InlineColumnInput
              onSubmit={addColumn}
              onCancel={() => setIsAddColumnOpen(false)}
            />
          ) : (
            <button
              onClick={() => setIsAddColumnOpen(true)}
              className="border border-gray-400 dark:border-gray-600 p-2 rounded text-gray-700 hover:bg-gray-100 flex items-center justify-center w-10 h-10"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default KanbanBoardView;