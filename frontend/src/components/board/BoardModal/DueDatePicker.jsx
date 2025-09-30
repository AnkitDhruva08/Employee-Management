"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Calendar,
  Clock,
  
} from "lucide-react";
import Swal from "sweetalert2";

     
const DueDatePicker = ({ dueDate, setDueDate, taskId }) => {

  const token = localStorage.getItem("token")

  // function for update due date
    const handleDueDateSave = async (dueDate) => {
      console.log("dueDate ==<<<>>>", dueDate.dueDate);
      if (!dueDate) {
        Swal.fire("Warning", "Due date cannot be empty", "warning");
        return;
      }
      try {
        const response = await fetch(
          `http://localhost:8000/api/kanban-tasks/task/${taskId}/`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ due_date: dueDate.dueDate }),
          }
        );
        if (!response.ok) {
          throw new Error("Failed to update due date");
        }
        const data = await response.json();
        console.log("Due date updated successfully:", data);
        Swal.fire({
          toast: true,
          icon: "success",
          title: "Due date updated",
          timer: 1500,
          position: "top-end",
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error updating due date:", error);
        Swal.fire("Error", error.message || "Failed to update due date", "error");
      }
    };

    const formatDate = useCallback((dateString) => {
        if (!dateString) return "No due date";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }, []);
  return(
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Due Date
      </label>
      <div className="relative">
        <input
          type="date"
          value={dueDate || ""}
          onChange={(e) => {
            setDueDate(e.target.value);
            handleDueDateSave({ dueDate: e.target.value });
          }}
          className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700"
        />
        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
      <p className="text-sm text-gray-600 mt-2 font-medium">
        <Clock size={14} className="inline-block mr-1" />
        {formatDate(dueDate)}
      </p>
    </div>
  )
}

export default DueDatePicker;