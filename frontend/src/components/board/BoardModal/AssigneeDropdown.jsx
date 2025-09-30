import React, { useState, useEffect } from "react";
import { ChevronDown, Check, UserPlus, X } from "lucide-react";
import Swal from "sweetalert2";

const AssigneeDropdown = ({
  assignee,
  setAssignee,
  showAssigneeDropdown,
  setShowAssigneeDropdown,
  assigneeDropdownRef,
  employeeList = [],
  taskId,
}) => {
  const [loadingIds, setLoadingIds] = useState([]);
  const token = localStorage.getItem("token");
  console.log('assignee ==<<>>', assignee);

  // Ensure assignee is always an array of IDs
  const assigneeIds = Array.isArray(assignee) ? assignee : [];

  // Get actual user objects from IDs
  const assignedUsers = employeeList.filter(emp => 
    assigneeIds.includes(emp.id)
  );

  // Helper: get initials
  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper: avatar colors
  const getAvatarColor = (id) => {
    const colors = [
      "bg-indigo-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
    ];
    return colors[id % colors.length];
  };

  // API call to update assignees
  const handleUpdateAssignees = async (assigneeIds) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-tasks/task/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ assignee: assigneeIds }),
        }
      );

      if (!response.ok) throw new Error("Failed to update assignees");

      const updatedTask = await response.json();
      return updatedTask;
    } catch (error) {
      console.error("Error updating assignees:", error);
      throw error;
    }
  };

  // Add/remove assignee
  const handleAssignToggle = async (user) => {
    try {
      setLoadingIds((prev) => [...prev, user.id]);
      
      const isAlreadyAssigned = assigneeIds.includes(user.id);
      const updatedAssigneeIds = isAlreadyAssigned
        ? assigneeIds.filter(id => id !== user.id)
        : [...assigneeIds, user.id];

      await handleUpdateAssignees(updatedAssigneeIds);
      setAssignee(updatedAssigneeIds);
      
      Swal.fire({
        toast: true,
        icon: "success",
        title: isAlreadyAssigned ? "Assignee removed" : "Assignee added",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire("Error", "Failed to update assignees", "error");
    } finally {
      setLoadingIds((prev) => prev.filter((id) => id !== user.id));
    }
  };

  // Remove single assignee
  const handleRemoveAssignee = async (e, user) => {
    e.stopPropagation();
    e.preventDefault(); // Prevent event bubbling
    await handleAssignToggle(user);
  };

  // Clear all assignees
  const handleUnassignAll = async () => {
    try {
      await handleUpdateAssignees([]);
      setAssignee([]);
      setShowAssigneeDropdown(false);
      
      Swal.fire({
        toast: true,
        icon: "success",
        title: "All assignees cleared",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire("Error", "Failed to clear assignees", "error");
    }
  };

  // Employees not yet assigned
  const availableEmployees = employeeList.filter(
    (emp) => !assigneeIds.includes(emp.id)
  );

  return (
    <div className="relative" ref={assigneeDropdownRef}>
      {/* Dropdown Trigger - Using div instead of button to avoid nesting issues */}
      <div
        onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
        className="w-full flex items-center gap-3 p-3 bg-white border border-gray-300 rounded-lg hover:border-gray-400 transition-all text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer"
        tabIndex={0}
        role="button"
        aria-haspopup="listbox"
        aria-expanded={showAssigneeDropdown}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setShowAssigneeDropdown(!showAssigneeDropdown);
          }
        }}
      >
        {assignedUsers.length > 0 ? (
          <div className="flex flex-wrap gap-1 flex-1 min-w-0">
            {assignedUsers.map((user) => (
              <div
                key={user.id}
                className={`flex items-center gap-1 pl-1 pr-2 py-1 ${getAvatarColor(
                  user.id
                )} rounded-full`}
              >
                <div
                  className="w-6 h-6 bg-white bg-opacity-30 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  title={user.username}
                >
                  {getInitials(user.username)}
                </div>
                <span className="text-white text-xs font-medium max-w-[100px] truncate">
                  {user.username}
                </span>
                <div
                  onClick={(e) => handleRemoveAssignee(e, user)}
                  className="hover:bg-white hover:bg-opacity-20 rounded-full p-0.5 transition-colors cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleRemoveAssignee(e, user);
                    }
                  }}
                >
                  <X className="w-3 h-3 text-white" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-4 h-4 text-gray-400" />
            </div>
            <span className="flex-1 text-left text-gray-500 font-medium">
              Select Assignees
            </span>
          </>
        )}
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${
            showAssigneeDropdown ? "rotate-180" : ""
          }`}
        />
      </div>

      {/* Dropdown Menu */}
      {showAssigneeDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-hidden">
          <div className="overflow-y-auto max-h-80">
            {/* Selected Count & Clear All */}
            {assignedUsers.length > 0 && (
              <div 
                key="header"
                className="p-3 border-b border-gray-200 flex items-center justify-between bg-gray-50"
              >
                <span className="text-sm font-medium text-gray-700">
                  {assignedUsers.length} selected
                </span>
                <div
                  onClick={handleUnassignAll}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleUnassignAll();
                    }
                  }}
                >
                  Clear all
                </div>
              </div>
            )}

            {/* Available Employees */}
            {availableEmployees.map((user) => {
              const isLoading = loadingIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  onClick={() => !isLoading && handleAssignToggle(user)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors mb-1 ${
                    isLoading
                      ? "opacity-50 cursor-wait"
                      : "hover:bg-gray-50 border border-transparent cursor-pointer"
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isLoading) {
                      handleAssignToggle(user);
                    }
                  }}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 ${getAvatarColor(
                      user.id
                    )} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                  >
                    {getInitials(user.username)}
                  </div>
                  
                  {/* Name & email */}
                  <div className="flex-1 text-left min-w-0">
                    <div className="font-medium truncate text-gray-900">
                      {user.username}
                    </div>
                    {user.company_email && (
                      <div className="text-xs text-gray-500 truncate">
                        {user.company_email}
                      </div>
                    )}
                  </div>
                  
                  {/* Loading spinner */}
                  {isLoading && (
                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  )}
                </div>
              );
            })}

            {/* No available employees message */}
            {availableEmployees.length === 0 && (
              <div 
                key="no-users"
                className="p-4 text-center text-gray-500"
              >
                All team members are assigned
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssigneeDropdown;