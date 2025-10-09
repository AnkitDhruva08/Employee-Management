import React, { useContext, useState } from "react";
import { Plus } from "lucide-react";

import TaskCard from "./TaskCard";
import TaskForm from "./TaskForm";
import ColumnHeader from "./ColumnHeader";
import TaskModal from "./TaskModal";
import { BoardContext } from "../../utils/context/BoardContext";

const KanbanColumn = ({ column, index }) => {
  const {
    columns,
    id: projectId,
    handleTaskDragOver,
    handleTaskDrop,
    handleTaskDragStart,
    priorityColors,
    updateTaskStatusAndColumn,
    addTask,
    deleteTask,
  } = useContext(BoardContext);

  // ✅ Use the latest column data from context
  const updatedColumn = columns.find((c) => c.id === column.id) || column;
  const columnTasks = updatedColumn.tasks || [];

  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);

  const openTaskModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeTaskModal = () => {
    setSelectedTask(null);
    setIsModalOpen(false);
  };

  const handleAddTask = async (taskData) => {
    if (taskData) {
      await addTask(column.id, taskData);
    }
    setIsAddingTask(false);
  };

  const handleStatusChange = (taskId, newStatusName) => {
    const fromColumnId = column.id;
    const targetColumn = columns.find((c) => c.name === newStatusName);
    if (targetColumn) {
      const task = columnTasks.find((t) => t.id === taskId);
      if (task) {
        updateTaskStatusAndColumn(task, fromColumnId, targetColumn.id);
      }
    }
  };

  return (
    <>
      <div className="flex-shrink-0 min-h-[400px] bg-gray-100 rounded-lg p-3">
        <ColumnHeader index={index} column={updatedColumn} />

        <div
          className="min-h-[400px] group"
          onDragOver={handleTaskDragOver}
          onDrop={(e) => handleTaskDrop(e, column.id)}
        >
          <div className="space-y-3">
            {/* ✅ Automatically re-renders when addTask updates context */}
            {columnTasks.map((task) => (
              <TaskCard
                key={task.id}
                projectId={projectId}
                taskId={task.id}
                task={task}
                onClick={() => openTaskModal(task)}
                onDragStart={(e) => handleTaskDragStart(e, task, column.id)}
                priorityColors={priorityColors}
                onStatusChange={handleStatusChange}
                deleteTask={deleteTask}
              />
            ))}

            {isAddingTask ? (
              <TaskForm
                onAdd={handleAddTask}
                onCancel={() => setIsAddingTask(false)}
              />
            ) : (
              <div className="hidden group-hover:flex">
                <button
                  onClick={() => setIsAddingTask(true)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 rounded-lg transition"
                >
                  <Plus className="w-4 h-4 text-gray-800" />
                  <span className="text-base font-bold text-gray-800">
                    Create
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && selectedTask && (
        <TaskModal task={selectedTask} onClose={closeTaskModal} />
      )}
    </>
  );
};


export default KanbanColumn;