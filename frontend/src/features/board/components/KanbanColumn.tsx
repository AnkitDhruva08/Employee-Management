import React, { useContext, useState } from "react";
import { Plus } from "lucide-react";
import TaskCard from "@/features/board/components/TaskCard";
import TaskForm from "@/features/board/components/TaskForm";
import ColumnHeader from "@/features/board/components/ColumnHeader";
import TaskModal from "@/features/board/components/TaskModal";
import { BoardContext } from "@/features/board/context/BoardContext";

const KanbanColumn = ({ column, index }: any) => {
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

  const updatedColumn = columns.find((c) => c.id === column.id) || column;
  const columnTasks = updatedColumn.tasks || [];

  const [selectedTask, setSelectedTask] = useState<any>(null);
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
      <div className="flex-shrink-0 w-72 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-sm">
        <ColumnHeader index={index} column={updatedColumn} />

        <div
          className="min-h-[360px] group"
          onDragOver={handleTaskDragOver}
          onDrop={(e) => handleTaskDrop(e, column.id)}
        >
          <div className="space-y-2.5">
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
              <div className="hidden group-hover:flex mt-1">
                <button
                  onClick={() => setIsAddingTask(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:border hover:border-blue-400 hover:text-blue-600 hover:bg-white transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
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