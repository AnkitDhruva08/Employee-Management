
"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Swal from "sweetalert2";


import {
  Plus,

} from "lucide-react";

import ColumnHeader from "./ColumnHeader";


const KanbanColumn = ({ 
  column, 
  index,
  columns,
  id,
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
  handleTaskDragOver,
  handleTaskDrop,
  handleTaskDragStart,
  setTaskModal,
  priorityColors,
  updateTaskStatusAndColumn,
  isAddingTask,
  setIsAddingTask,
  addTask,
  deleteTask
}) => {
  return (
    <div
      key={column.id}
      className="flex-shrink-0 min-h-[400px] bg-gray-100 rounded-lg p-3"
    >
      {/* Column Header */}
      <ColumnHeader
        column={column}
        index={index}
        columns={columns}
        editingColumn={editingColumn}
        setEditingColumn={setEditingColumn}
        hoveredColumn={hoveredColumn}
        setHoveredColumn={setHoveredColumn}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        updateColumn={updateColumn}
        moveColumn={moveColumn}
        deleteColumn={deleteColumn}
        menuRef={menuRef}
      />

      {/* Tasks Container */}
      <div
        className="min-h-[400px] bg-gray-100 rounded-lg p-3 group"
        onDragOver={handleTaskDragOver}
        onDrop={(e) => handleTaskDrop(e, column.id)}
      >
        <div className="space-y-3">
          {column.tasks.map((task) => (
            <TaskCard
              key={task.id}
              projectId={id}
              task={task}
              onDragStart={(e) =>
                handleTaskDragStart(e, task, column.id)
              }
              onClick={() => setTaskModal(task)}
              priorityColors={priorityColors}
              onStatusChange={(taskId, newStatusName) => {
                const fromColumnId = column.id;
                const targetColumn = columns.find(
                  (c) => c.name === newStatusName
                );
                if (targetColumn) {
                  updateTaskStatusAndColumn(
                    task,
                    fromColumnId,
                    targetColumn.id
                  );
                }
              }}
              deleteTask={deleteTask}
            />
          ))}

          {/* Add Task Button */}
          {isAddingTask === column.id ? (
            <TaskForm
              onAdd={(taskData) => {
                if (taskData) {
                  addTask(column.id, taskData);
                }
                setIsAddingTask(null);
              }}
            />
          ) : (
            <div className="hidden group-hover:flex">
              <button
                onClick={() => setIsAddingTask(column.id)}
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
  );
};


export default KanbanColumn;