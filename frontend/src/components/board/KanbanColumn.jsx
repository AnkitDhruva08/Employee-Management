import React, { useContext, useState } from "react";
import { Plus } from "lucide-react";

import TaskCard from "./TaskCard";
import TaskForm from "./TaskForm";
import ColumnHeader from "./ColumnHeader";
import TaskModal from "./TaskModal";
import { BoardContext } from "../../utils/context/BoardContext";

const KanbanColumn = ({ column, index, tasks }) => {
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


  // Modal state
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);

  // Filter tasks for this specific column
  const columnTasks = tasks.filter(task => task.column === column.id);

  // Hide column if no tasks after filtering
  // if (columnTasks.length === 0 && !isAddingTask) {
  //   return null; // This will hide the entire column
  // }

  // Modal handlers
  const openTaskModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeTaskModal = () => {
    setSelectedTask(null);
    setIsModalOpen(false);
  };

  // Task handlers
  const handleAddTask = (taskData) => {
    if (taskData) {
      addTask(column.id, taskData);
    }
    setIsAddingTask(false);
  };

  const handleStatusChange = (taskId, newStatusName) => {
    const fromColumnId = column.id;
    const targetColumn = columns.find((c) => c.name === newStatusName);
    if (targetColumn) {
      const task = columnTasks.find(t => t.id === taskId);
      if (task) {
        updateTaskStatusAndColumn(task, fromColumnId, targetColumn.id);
      }
    }
  };

  return (
    <>
      <div className="flex-shrink-0 min-h-[400px] bg-gray-100 rounded-lg p-3">
        {/* Column Header */}
        <ColumnHeader index={index} column={column} />

        {/* Tasks Container */}
        <div
          className="min-h-[400px] group"
          onDragOver={handleTaskDragOver}
          onDrop={(e) => handleTaskDrop(e, column.id)}
        >
          <div className="space-y-3">
            {/* Render filtered tasks for this column */}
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

            {/* Add Task Section */}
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
                  <span className="text-base font-bold text-gray-800">Create</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {isModalOpen && selectedTask && (
        <TaskModal task={selectedTask} onClose={closeTaskModal} />
      )}
    </>
  );
};

export default KanbanColumn;