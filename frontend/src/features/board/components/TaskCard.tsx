// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  useCallback,
} from "react";
import { useParams } from "react-router-dom";
import { MoreHorizontal, Pencil, UserPlus, Calendar, Tag, ChevronRight } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";
import {
  fetchKanbanColumn,
  fetchEmployees,
  fetchKanbanTaskById,
} from "@/shared/api";
import { BoardContext } from "@/features/board/context/BoardContext";
import AssigneeAvatarStack from "@/features/board/components/AssigneeAvatarStack";
import { getPriorityClasses } from "@/features/board/components/TaskConfig";

import { BACKEND_URL } from "@/config";

const TaskCard = ({ taskId, projectId, onDragStart, onClick, deleteTask }: any) => {
  const { id: projectIdParam } = useParams();
  const { updateTaskStatusAndColumn } = useContext(BoardContext);

  const [task, setTask] = useState<any>(null);
  const [columns, setColumns] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showMenu, setShowMenu] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");

  const menuRef = useRef();
  const assigneeDropdownRef = useRef();
  const inputRef = useRef();
  const token = localStorage.getItem("token");

  const loadData = useCallback(async () => {
    try {
      const [columnsData, employeesData, taskData] = await Promise.all([
        fetchKanbanColumn(token, projectIdParam),
        fetchEmployees(token),
        fetchKanbanTaskById(token, taskId),
      ]);
      const fetchedTask = taskData || null;
      setColumns(columnsData || []);
      setEmployees(employeesData || []);
      setTask(fetchedTask);
      setEditedTitle(fetchedTask?.title || "");
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Error", "Failed to load task data.");
    }
  }, [projectIdParam, token, taskId]);

  useEffect(() => {
    if (projectIdParam && token) loadData();
  }, [projectIdParam, token, loadData]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
        setShowStatusMenu(false);
      }
      if (assigneeDropdownRef.current && !assigneeDropdownRef.current.contains(e.target)) {
        setShowAssigneeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isEditingTitle && inputRef.current) inputRef.current.focus();
  }, [isEditingTitle]);

  const handleTitleSubmit = async () => {
    if (!editedTitle.trim() || editedTitle === task.title) {
      setIsEditingTitle(false);
      return;
    }
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/kanban-tasks/task/${task.id}/`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ title: editedTitle }),
        }
      );
      if (!response.ok) {
        toast.error("Error", "Failed to update task title.");
        return;
      }
      const updatedData = await response.json();
      toast.success("Title Updated", `Task renamed to "${updatedData.title}".`);
      setEditedTitle(updatedData.title);
      task.title = updatedData.title;
      setIsEditingTitle(false);
    } catch (error) {
      console.error("Error updating task title:", error);
      toast.error("Error", "Something went wrong while updating the task.");
    }
  };

  const handleStatusClick = async (columnName, e) => {
    e.stopPropagation();
    const targetColumn = columns.find((c) => c.column_name === columnName);
    const columnId = targetColumn?.id || null;
    if (!columnId) return;
    try {
      await updateTaskStatusAndColumn(task, columnName, columnId);
      setTask((prev) => ({ ...prev, status: columnName, kanban_column: columnId }));
      setShowStatusMenu(false);
      setShowMenu(false);
      toast.success("Status Updated", `Moved to "${columnName}".`);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Status update failed:", error);
      toast.error("Error", "Failed to update status.");
    }
  };

  const handleUpdateAssignees = async (assigneeIds) => {
    const response = await fetch(
      `${BACKEND_URL}/api/kanban-tasks/task/${taskId}/`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ assignee: assigneeIds }),
      }
    );
    if (!response.ok) throw new Error("Failed to update assignees");
    return await response.json();
  };

  const handleUserToggleAssign = async (user, e) => {
    e.stopPropagation();
    try {
      const currentAssignees = task.assignee || [];
      const isAssigned = currentAssignees.includes(user.id);
      const updatedAssignees = isAssigned
        ? currentAssignees.filter((id) => id !== user.id)
        : [...currentAssignees, user.id];
      const updatedTask = await handleUpdateAssignees(updatedAssignees);
      setTask(updatedTask);
      setShowAssigneeDropdown(false);
      toast.success(
        isAssigned ? "Unassigned" : "Assigned",
        `${user.username} ${isAssigned ? "removed from" : "added to"} this task.`
      );
    } catch (error) {
      console.error("Failed to update assignment:", error);
      toast.error("Error", "Failed to update assignment.");
    }
  };

  const handleCardClick = (e) => {
    if (
      !menuRef.current?.contains(e.target) &&
      !assigneeDropdownRef.current?.contains(e.target) &&
      !e.target.closest("button") &&
      !e.target.closest("input")
    ) {
      onClick(task);
    }
  };

  if (!task) return null;

  const assignedUserIds = task.assignee || [];
  const unassignedEmployees = employees.filter((emp) => !assignedUserIds.includes(emp.id));

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={handleCardClick}
      className="group relative bg-white border border-slate-200/80 rounded-xl p-4 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all"
      data-task-id={taskId}
    >
      {/* Menu Button */}
      <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition" ref={menuRef}>
        <button
          onClick={(e) => { e.stopPropagation(); setShowMenu((p) => !p); setShowAssigneeDropdown(false); }}
          className="w-6 h-6 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
        >
          <MoreHorizontal size={13} />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-8 w-44 bg-white border border-slate-200/80 rounded-xl shadow-xl z-50 overflow-hidden">
            {/* Change Status */}
            <div className="relative">
              <button
                className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                onClick={(e) => { e.stopPropagation(); setShowStatusMenu((p) => !p); }}
              >
                <span>Change Status</span>
                <ChevronRight size={12} className="text-slate-400" />
              </button>
              {showStatusMenu && (
                <div className="absolute left-full top-0 ml-1 w-44 bg-white border border-slate-200/80 rounded-xl shadow-xl z-50 overflow-hidden">
                  {columns
                    .filter((s) => s.column_name !== task.status)
                    .map((s) => (
                      <button
                        key={s.id}
                        className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                        onClick={(e) => handleStatusClick(s.column_name, e)}
                      >
                        {s.column_name}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100">
              {["Copy link", "Add label", "Archive"].map((opt, i) => (
                <button
                  key={i}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100">
              <button
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
                onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
              >
                Delete Task
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Title */}
      <div className="flex items-center justify-between mb-2.5 pr-6">
        {isEditingTitle ? (
          <input
            ref={inputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSubmit();
              if (e.key === "Escape") { setIsEditingTitle(false); setEditedTitle(task.title); }
            }}
            className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
          />
        ) : (
          <div className="flex items-center w-full gap-1.5">
            <h4 className="text-xs font-black text-slate-800 truncate flex-1">{task.title}</h4>
            <button
              onClick={(e) => { e.stopPropagation(); setIsEditingTitle(true); }}
              className="flex-shrink-0 text-slate-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition"
            >
              <Pencil size={11} />
            </button>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityClasses(task.priority)}`}>
          {task.priority?.toUpperCase()}
        </span>
        {task.due_date && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200/80">
            <Calendar size={10} />
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
        {task.tags?.length > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
            <Tag size={10} />
            {task.tags.length}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
        <AssigneeAvatarStack task={task} employees={employees} />

        {/* Assignee Dropdown */}
        <div className="relative" ref={assigneeDropdownRef}>
          <button
            onClick={(e) => { e.stopPropagation(); setShowAssigneeDropdown((p) => !p); setShowMenu(false); }}
            className="w-6 h-6 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
            aria-label="Assign User"
          >
            <UserPlus size={12} />
          </button>

          {showAssigneeDropdown && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-slate-200/80 rounded-xl shadow-xl z-50 overflow-hidden">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3.5 py-2 border-b border-slate-100">
                Add Assignee
              </p>
              {unassignedEmployees.length > 0 ? (
                unassignedEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    className="flex items-center gap-2 w-full px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    onClick={(e) => handleUserToggleAssign(emp, e)}
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center text-[9px] font-black">
                      {emp.username[0].toUpperCase()}
                    </div>
                    {emp.username}
                  </button>
                ))
              ) : (
                <p className="px-3.5 py-3 text-[10px] font-semibold text-slate-400 text-center italic">
                  All users assigned
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default TaskCard;