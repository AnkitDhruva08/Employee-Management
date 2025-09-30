import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  useCallback,
} from "react";
import { useParams } from "react-router-dom";
import { MoreHorizontal, Pencil, UserPlus, Calendar, Tag } from "lucide-react";
import Swal from "sweetalert2";

// Assuming 'updateTask' utility is available (will be used for assignment logic)
import {
  fetchKanbanColumn,
  fetchEmployees,
  fetchKanbanTaskById,
} from "../../utils/api";
import { BoardContext } from "../../utils/context/BoardContext";
import AssigneeAvatarStack from "./AssigneeAvatarStack";
import { getPriorityClasses } from "./TaskConfig";

const TaskCard = ({ taskId, projectId, onDragStart, onClick, deleteTask }) => {
  const { id: projectIdParam } = useParams(); // Rename 'id' to avoid conflict with task 'id'
  const { updateTaskStatusAndColumn } = useContext(BoardContext);

  const [task, setTask] = useState(null);
  const [columns, setColumns] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");

  const menuRef = useRef();
  const assigneeDropdownRef = useRef();
  const inputRef = useRef();
  const token = localStorage.getItem("token");

  // Load data
  const loadData = useCallback(async () => {
    try {
      const [columnsData, employeesData, taskData] = await Promise.all([
        fetchKanbanColumn(token, projectIdParam),
        fetchEmployees(token),
        fetchKanbanTaskById(token, taskId),
      ]);

      // taskData is an array of tasks (even if it's one), take the first element
      const fetchedTask = taskData[0] || null;

      setColumns(columnsData || []);
      setEmployees(employeesData || []);
      setTask(fetchedTask);
      setEditedTitle(fetchedTask?.title || "");
    } catch (error) {
      console.error("Failed to load data:", error);
      Swal.fire("Error", "Failed to load task data", "error");
    }
  }, [projectIdParam, token, taskId]);

  useEffect(() => {
    if (projectIdParam && token) loadData();
  }, [projectIdParam, token, loadData]);

  // Click outside handler for dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      // Close all menus/dropdowns
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
        setShowStatusMenu(false);
      }
      if (
        assigneeDropdownRef.current &&
        !assigneeDropdownRef.current.contains(e.target)
      ) {
        setShowAssigneeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when editing title
  useEffect(() => {
    if (isEditingTitle && inputRef.current) inputRef.current.focus();
  }, [isEditingTitle]);

  // Update task title
  const handleTitleSubmit = async () => {
    if (!editedTitle.trim() || editedTitle === task.title) {
      setIsEditingTitle(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-tasks/task/${task.id}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: editedTitle }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error(
          "Failed to update task:",
          errorData.detail || response.statusText
        );
        Swal.fire("Error", "Failed to update task title.", "error");
        return;
      }

      const updatedData = await response.json();
      let countdown = 3;
      let timerInterval;
      Swal.fire({
        icon: "success",
        title: `Task title updated successfully!`,
        toast: true,
        position: "top-end",
        timer: countdown * 1000,
        timerProgressBar: true,
        showConfirmButton: false,
        willClose: () => {
          clearInterval(timerInterval);
        },
      });
      setEditedTitle(updatedData.title);
      task.title = updatedData.title;
      setIsEditingTitle(false);
      setIsEditingTitle(false);
    } catch (error) {
      console.error("Error updating task title:", error);
      Swal.fire(
        "Error",
        "Something went wrong while updating the task.",
        "error"
      );
    }
  };

  // Update task status.
  const handleStatusClick = async (columnName, e) => {
    e.stopPropagation(); // Prevent card click event

    // Find the target column ID
    const targetColumn = columns.find((c) => c.column_name === columnName);
    const columnId = targetColumn?.id || null;

    if (!columnId) {
      console.error("Target column not found.");
      return;
    }

    try {
      // 1. Call API + global state update
      await updateTaskStatusAndColumn(task, columnName, columnId);

      // 2. Update local state
      setTask((prev) => ({
        ...prev,
        status: columnName,
        kanban_column: columnId,
      }));

      // 3. Close menus
      setShowStatusMenu(false);
      setShowMenu(false);

      // 4. Success alert then reload
      Swal.fire({
        icon: "success",
        toast: true,
        title: `Status changed to ${columnName}`,
        position: "top-end",
        timer: 1500,
        showConfirmButton: false,
        willClose: () => {
          window.location.reload(); // 🔄 reload after Swal closes
        },
      });
    } catch (error) {
      console.error("Status update failed:", error);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  const handleUpdateAssignees = async (assigneeIds) => {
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

      const toastTitle = isAssigned
        ? `${user.username} unassigned`
        : `${user.username} assigned`;

      const updatedTask = await handleUpdateAssignees(updatedAssignees);
      setTask(updatedTask);

      setShowAssigneeDropdown(false);

      Swal.fire({
        icon: "success",
        toast: true,
        title: toastTitle,
        position: "top-end",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Failed to update assignment:", error);
      Swal.fire("Error", "Failed to update assignment", "error");
    }
  };

  // Handle Card Click (Opens Modal)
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

  // Filtered List for the Assignee Dropdown (only unassigned users)
  const unassignedEmployees = employees.filter(
    (emp) => !assignedUserIds.includes(emp.id)
  );

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={handleCardClick}
      className="group relative bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-lg transition-shadow mb-3"
      data-task-id={taskId}
    >
      {/* Menu Button */}
      <div
        className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition"
        ref={menuRef}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu((prev) => !prev);
            setShowAssigneeDropdown(false);
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <MoreHorizontal size={18} />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-200 shadow-lg rounded-md z-50 divide-y divide-gray-100">
            {/* Status Menu */}
            <div className="relative py-1">
              <button
                className="flex justify-between items-center w-full px-4 py-2 text-sm hover:bg-gray-50 text-gray-700"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowStatusMenu((prev) => !prev);
                }}
              >
                <span>Change status</span>
                <span className="text-xs text-gray-400">▶</span>
              </button>
              {showStatusMenu && (
                <div className="absolute left-full top-0 ml-1 w-48 bg-white border border-gray-200 shadow-xl rounded-lg z-50">
                  {columns
                    // Filter out the current column status to avoid redundancy
                    .filter((status) => status.column_name !== task.status)
                    .map((status) => (
                      <button
                        key={status.id}
                        className="block w-full px-4 py-2 text-sm text-left hover:bg-indigo-50 hover:text-indigo-700 text-gray-700"
                        onClick={(e) =>
                          handleStatusClick(status.column_name, e)
                        }
                      >
                        {status.column_name}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="py-1">
              {["Copy link", "Add label", "Archive"].map((opt, i) => (
                <button
                  key={i}
                  className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50 text-gray-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="py-1">
              <button
                className="block w-full px-4 py-2 text-sm text-left hover:bg-red-50 text-red-500"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
              >
                Delete Task
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Task Title Area */}
      <div className="flex items-center justify-between mb-2 pr-6">
        {isEditingTitle ? (
          <input
            ref={inputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSubmit();
              if (e.key === "Escape") {
                setIsEditingTitle(false);
                setEditedTitle(task.title);
              }
            }}
            className="w-full text-base font-semibold text-gray-800 border-b border-gray-300 p-0 focus:outline-none focus:border-indigo-500 transition"
          />
        ) : (
          <div className="flex items-center w-full">
            <h4 className="text-base font-semibold text-gray-800 truncate mr-2 flex-1">
              {task.title}
            </h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingTitle(true);
              }}
              className="flex-shrink-0 text-gray-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-auto"
            >
              <Pencil size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Task Metadata (Priority, Tags, Due Date) */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {/* Priority Pill */}
        <span
          className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityClasses(
            task.priority
          )}`}
        >
          {task.priority?.toUpperCase()}
        </span>

        {/* Due Date */}
        {task.due_date && (
          <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            <Calendar size={12} className="text-gray-400" />
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}

        {/* Tag Count */}
        {task.tags && task.tags.length > 0 && (
          <span className="flex items-center gap-1 text-xs text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
            <Tag size={12} />
            {task.tags.length}
          </span>
        )}
      </div>

      {/* Assignee Footer (Avatar Stack) */}
      <div className="flex justify-between items-center pt-2 border-t border-gray-50">
        {/* Assigned User Display (Avatar Stack Component) */}
        <AssigneeAvatarStack task={task} employees={employees} />

        {/* Assignee Dropdown Button (New Assignee) */}
        <div className="relative" ref={assigneeDropdownRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowAssigneeDropdown((prev) => !prev);
              setShowMenu(false);
            }}
            className="p-1 rounded-full text-gray-500 hover:bg-indigo-100 hover:text-indigo-600 transition-colors"
            aria-label="Assign User"
          >
            <UserPlus size={18} />
          </button>

          {showAssigneeDropdown && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-white border border-gray-200 shadow-xl rounded-lg z-50">
              <h5 className="text-xs font-semibold text-gray-500 px-3 py-2 border-b">
                Add Assignee:
              </h5>

              {/* Conditional rendering based on unassigned employees */}
              {unassignedEmployees.length > 0 ? (
                unassignedEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-sm hover:bg-indigo-50 hover:text-indigo-700 text-gray-700 transition-colors"
                    onClick={(e) => handleUserToggleAssign(emp, e)}
                  >
                    <div className="w-5 h-5 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-xs">
                      {emp.username[0].toUpperCase()}
                    </div>
                    {emp.username}
                  </button>
                ))
              ) : (
                <p className="px-3 py-3 text-sm text-gray-500 text-center italic">
                  All users assigned!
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
