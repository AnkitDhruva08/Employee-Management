import React, { useState } from "react";
import { ChevronDown, Check, UserPlus, X, User } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";

import { BACKEND_URL } from "@/config";

const AssigneeDropdown = ({
  assignee = [],
  setAssignee,
  showAssigneeDropdown,
  setShowAssigneeDropdown,
  assigneeDropdownRef,
  employeeList = [],
  taskId,
}: any) => {
  const [loadingIds, setLoadingIds] = useState<any[]>([]);
  const token = localStorage.getItem("token");

  // Ensure assignee is always an array of IDs
  const assigneeIds = Array.isArray(assignee) ? assignee : [];

  // Get actual user objects from IDs
  const assignedUsers = employeeList.filter((emp) => assigneeIds.includes(emp.id));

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

  // Helper: professional soft tone backgrounds for initials avatar fallback
  const getAvatarBg = (id) => {
    const bgs = [
      "bg-blue-50 text-blue-600 border-blue-100",
      "bg-purple-50 text-purple-600 border-purple-100",
      "bg-emerald-50 text-emerald-600 border-emerald-100",
      "bg-indigo-50 text-indigo-600 border-indigo-100",
      "bg-rose-50 text-rose-600 border-rose-100",
      "bg-amber-50 text-amber-600 border-amber-100",
    ];
    return bgs[id % bgs.length];
  };

  // API call to update assignees
  const handleUpdateAssignees = async (targetIds) => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/kanban-tasks/task/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ assignee: targetIds }),
        }
      );

      if (!response.ok) throw new Error("Failed to update pipeline assignees");
      return await response.json();
    } catch (error) {
      console.error("Assignee transmission error:", error);
      throw error;
    }
  };

  // Add/remove assignee vector
  const handleAssignToggle = async (user) => {
    const isAlreadyAssigned = assigneeIds.includes(user.id);
    const updatedAssigneeIds = isAlreadyAssigned
      ? assigneeIds.filter((id) => id !== user.id)
      : [...assigneeIds, user.id];

    try {
      setLoadingIds((prev) => [...prev, user.id]);
      await handleUpdateAssignees(updatedAssigneeIds);
      setAssignee(updatedAssigneeIds);

      if (isAlreadyAssigned) {
        toast.success("Resource Deallocated", `${user.username} unassigned from task context.`);
      } else {
        toast.success("Resource Allocated", `${user.username} linked to active scope.`);
      }
    } catch (error) {
      toast.error("Mutation Fault", "Unable to securely process assignee adjustments down pipeline.");
    } finally {
      setLoadingIds((prev) => prev.filter((id) => id !== user.id));
    }
  };

  // Remove single assignee bubble element safely
  const handleRemoveAssignee = async (e, user) => {
    e.stopPropagation();
    e.preventDefault();
    if (loadingIds.includes(user.id)) return;
    await handleAssignToggle(user);
  };

  // Flush all active assignments
  const handleUnassignAll = async (e) => {
    e.stopPropagation();
    try {
      await handleUpdateAssignees([]);
      setAssignee([]);
      setShowAssigneeDropdown(false);
      toast.success("Operators Cleared", "Task assignment array completely reset.");
    } catch (error) {
      toast.error("Mutation Fault", "An error occurred while cleaning allocation parameters.");
    }
  };

  // Filter lists explicitly
  const availableEmployees = employeeList.filter((emp) => !assigneeIds.includes(emp.id));

  return (
    <div className="relative w-full select-none" ref={assigneeDropdownRef}>
      {/* Trigger Area Container */}
      <div
        onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
        className={`w-full flex items-center justify-between gap-3 p-2.5 bg-white border rounded-xl transition-all cursor-pointer min-h-[44px] ${
          showAssigneeDropdown
            ? "border-blue-500 ring-2 ring-blue-500/10 shadow-sm"
            : "border-slate-200 hover:border-slate-300"
        }`}
        tabIndex={0}
        role="button"
        aria-haspopup="listbox"
        aria-expanded={showAssigneeDropdown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowAssigneeDropdown(!showAssigneeDropdown);
          }
        }}
      >
        {assignedUsers.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
            {assignedUsers.map((user) => (
              <div
                key={user.id}
                className="inline-flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold shadow-sm transition-all animate-in fade-in duration-100"
              >
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[10px] border ${getAvatarBg(user.id)}`}
                  title={user.username}
                >
                  {getInitials(user.username)}
                </div>
                <span className="max-w-[90px] truncate text-slate-700 font-bold">{user.username}</span>
                <button
                  type="button"
                  onClick={(e) => handleRemoveAssignee(e, user)}
                  disabled={loadingIds.includes(user.id)}
                  className="p-0.5 rounded-md hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer outline-none"
                >
                  <X className="w-3 h-3" strokeWidth={2.5} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-slate-400">
            <div className="w-6 h-6 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center flex-shrink-0">
              <UserPlus size={13} className="text-slate-400" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Allocate Team Operators
            </span>
          </div>
        )}
        
        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-200 shrink-0 mr-1 ${
            showAssigneeDropdown ? "rotate-180 text-slate-600" : ""
          }`}
        />
      </div>

      {/* Floating Panel Dropdown Context */}
      {showAssigneeDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 origin-top">
          {/* Header Utilities */}
          {assignedUsers.length > 0 && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span className="text-slate-500 font-extrabold">{assignedUsers.length} Allocated</span>
              <button
                type="button"
                onClick={handleUnassignAll}
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded-md transition-all font-extrabold"
              >
                Clear all
              </button>
            </div>
          )}

          {/* List Section Wrapper */}
          <div className="overflow-y-auto max-h-64 p-1 space-y-0.5">
            {/* Active Allocated Rows First (Visual feedback checkmarks) */}
            {assignedUsers.map((user) => (
              <div
                key={`assigned-${user.id}`}
                onClick={() => !loadingIds.includes(user.id) && handleAssignToggle(user)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-blue-50/40 border border-blue-100/40 text-left transition-colors cursor-pointer"
                role="button"
                tabIndex={0}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border shrink-0 ${getAvatarBg(user.id)}`}>
                  {getInitials(user.username)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-blue-900 truncate">{user.username}</div>
                  {user.company_email && <div className="text-[10px] text-blue-600/70 truncate font-semibold">{user.company_email}</div>}
                </div>
                {loadingIds.includes(user.id) ? (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <Check size={14} strokeWidth={3} className="text-blue-600 shrink-0" />
                )}
              </div>
            ))}

            {/* Unallocated Available Workers */}
            {availableEmployees.map((user) => {
              const isLoading = loadingIds.includes(user.id);
              return (
                <div
                  key={`available-${user.id}`}
                  onClick={() => !isLoading && handleAssignToggle(user)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-transparent text-left transition-colors ${
                    isLoading ? "opacity-50 cursor-wait" : "hover:bg-slate-50 cursor-pointer"
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isLoading) {
                      e.preventDefault();
                      handleAssignToggle(user);
                    }
                  }}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border shrink-0 ${getAvatarBg(user.id)}`}>
                    {getInitials(user.username)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-700 truncate group-hover:text-slate-900">{user.username}</div>
                    {user.company_email && <div className="text-[10px] text-slate-400 truncate font-medium">{user.company_email}</div>}
                  </div>
                  {isLoading && (
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin shrink-0" />
                  )}
                </div>
              );
            })}

            {/* Empty Context State Boundary */}
            {employeeList.length === 0 && (
              <div className="p-4 text-center text-xs font-semibold text-slate-400 italic">
                No active company operator records localized
              </div>
            )}
            
            {employeeList.length > 0 && availableEmployees.length === 0 && assignedUsers.length === 0 && (
              <div className="p-4 text-center text-xs font-semibold text-slate-400">
                All personnel deployed to context node
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssigneeDropdown;