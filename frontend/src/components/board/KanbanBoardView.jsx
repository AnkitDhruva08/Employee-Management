
"use client";
import React, { useState, useRef, useEffect } from "react";


import {
  Plus,
} from "lucide-react";


import InlineColumnInput from "./InlineColumnInput";
import KanbanColumn from "./KanbanColumn";
const KanbanBoardView = ({ 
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
    isAddColumnOpen,
    setIsAddColumnOpen,
    handleAddColumn,
    deleteTask
  }) => {
    return (
      <div className="p-6">
        <div className="flex gap-6 overflow-x-auto">
          {/* Columns */}
          {columns.map((column, index) => (
            <KanbanColumn
              key={column.id}
              column={column}
              index={index}
              columns={columns}
              id={id}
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
              handleTaskDragOver={handleTaskDragOver}
              handleTaskDrop={handleTaskDrop}
              handleTaskDragStart={handleTaskDragStart}
              setTaskModal={setTaskModal}
              priorityColors={priorityColors}
              updateTaskStatusAndColumn={updateTaskStatusAndColumn}
              isAddingTask={isAddingTask}
              setIsAddingTask={setIsAddingTask}
              addTask={addTask}
              deleteTask={deleteTask}
            />
          ))}
  
          {/* Add Column */}
          <div className="flex-shrink-0 w-80">
            {isAddColumnOpen ? (
              <InlineColumnInput
                onSubmit={handleAddColumn}
                onCancel={() => setIsAddColumnOpen(false)}
              />
            ) : (
              <button
                onClick={() => setIsAddColumnOpen(true)}
                className="border border-gray-700 p-2 rounded text-gray-700 hover:bg-gray-100 flex items-center justify-center w-10 h-10"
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