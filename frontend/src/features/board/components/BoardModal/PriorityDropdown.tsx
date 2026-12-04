"use client";
import React from "react";
import { ChevronDown, Check } from "lucide-react";
import Swal from "sweetalert2";
import { priorityOptions } from "@/features/board/components/TaskConfig";

import { BACKEND_URL } from "@/config";

const PriorityDropdown = ({
  priority,
  setPriority,
  showPriorityDropdown,
  setShowPriorityDropdown,
  priorityDropdownRef,
  getPriorityOption,
  taskId

}: any) => {

  const token = localStorage.getItem("token")


  // function for updating the task priority
  const updateTaskPriority = async (newPriority) => {

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/kanban-tasks/task/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ priority: newPriority }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error("Failed to update:", error);
        return;
      }

        Swal.fire({
              toast: true,
              icon: "success",
              title: "Priority updated successfully",
              timer: 1500,    
              position: "top-end",
              showConfirmButton: false,
            });

      setPriority(newPriority); 
      setShowPriorityDropdown(false);
    } catch (error) {
      console.error("Error updating task priority:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update task priority",
      });
    }
  };

  return (
    <div className="relative" ref={priorityDropdownRef}>
      <button
        onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
        className={`w-full flex items-center gap-3 p-3 border rounded-lg transition-all text-gray-700 ${
          getPriorityOption(priority).color
        }`}
      >
        <span className="text-lg flex-shrink-0">
          {getPriorityOption(priority).icon}
        </span>
        <span className="flex-1 text-left font-semibold text-gray-900">
          {getPriorityOption(priority).label} Priority
        </span>
        <ChevronDown className="w-4 h-4 text-gray-600" />
      </button>

      {showPriorityDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 animate-in fade-in slide-in-from-top-2">
          <div className="p-2">
            {priorityOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => updateTaskPriority(option.value)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm transition-all ${
                  priority === option.value
                    ? option.color + " font-semibold"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <span className="text-lg">{option.icon}</span>
                <span className="font-semibold">{option.label} Priority</span>
                {priority === option.value && (
                  <Check className="w-4 h-4 text-blue-600 ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PriorityDropdown;
