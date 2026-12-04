"use client";
import React, { useState } from "react";
import { Edit3 } from "lucide-react";
import Swal from "sweetalert2";

import { BACKEND_URL } from "../../../config";

const TitleEditor = ({
  title,
  setTitle,
  isEditing,
  setIsEditing,
  inputRef,
  originalTitle,
  task
}) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const handleTitleSubmit = async () => {
    if (!title.trim()) {
      Swal.fire("Warning", "Title cannot be empty", "warning");
      return;
    }

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/kanban-tasks/task/${task.id}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Failed to update task:", errorData.detail || response.statusText);
        Swal.fire("Error", "Failed to update task title.", "error");
        return;
      }

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Title updated successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      setIsEditing(false); // ✅ hide input and buttons after successful update

    } catch (error) {
      console.error("Error updating task title:", error);
      Swal.fire("Error", "Something went wrong while updating the task.", "error");
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleTitleSubmit();
            if (e.key === "Escape") {
              setTitle(originalTitle);
              setIsEditing(false);
            }
          }}
          className="w-full text-2xl font-bold p-3 border-2 border-blue-500 rounded-lg focus:outline-none bg-blue-50 text-gray-800"
        />
        <div className="flex gap-2">
          <button
            onClick={handleTitleSubmit}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => {
              setTitle(originalTitle);
              setIsEditing(false);
            }}
            className="px-4 py-2 text-gray-600 text-sm hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <h1
      className="text-2xl font-bold text-gray-900 cursor-pointer p-3 rounded-lg transition-colors group relative hover:bg-gray-50"
      onClick={() => setIsEditing(true)}
    >
      {title}
      <Edit3 className="absolute top-1/2 -translate-y-1/2 right-3 w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </h1>
  );
};

export default TitleEditor;
