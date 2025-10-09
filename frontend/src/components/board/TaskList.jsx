import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useContext,
} from "react";
import { useParams } from "react-router-dom";
import {
  Edit3,
  Trash2,
  Plus,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  X,
} from "lucide-react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import Swal from "sweetalert2";
import FilterSection from "./FilterSection";
import BoardControls from "./BoardControls";
import { fetchKanbanColumn, fetchTasksWithFilters } from "../../utils/api";
import TaskForm from "../board/TaskForm";
import TaskModal from "../board/TaskModal";
import { getPriorityClasses } from "./TaskConfig";
import { BoardContext } from "../../utils/context/BoardContext";

const TaskList = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");
  const { addTask, deleteTask } = useContext(BoardContext);

  // ==================== STATE MANAGEMENT ====================
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [groupBy, setGroupBy] = useState("Status");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [taskModal, setTaskModal] = useState(null);
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const [isLoading, setIsLoading] = useState(false);

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedWorkType, setSelectedWorkType] = useState("All");
  const [selectedLabel, setSelectedLabel] = useState("All");

  const [availableFilters, setAvailableFilters] = useState({
    assignees: ["All"],
    priorities: ["All", "High", "Medium", "Low"],
    statuses: ["All"],
    workTypes: ["All", "Bug", "Feature", "Improvement"],
    labels: ["All", "Frontend", "Backend", "DevOps", "Research"],
  });

  // Sorting States
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState(null);

  // ==================== REFS ====================
  const modalRef = useRef(null);

  // ==================== DATA FETCHING ====================
  const defaultColumnId = columns.length > 0 ? columns[0].id : null;

  const loadData = useCallback(async () => {
    if (!id || !token) return;

    setIsLoading(true);

    try {
      // Build filters object matching Django backend parameter names
      const filters = {
        search: searchTerm.trim() || null,
        priority:
          selectedPriority !== "All" ? selectedPriority.toLowerCase() : null,

        // Status filter: always use id
        status:
          selectedStatus && selectedStatus !== "All"
            ? typeof selectedStatus === "object"
              ? selectedStatus.id
              : selectedStatus
            : null,

        assignee:
          selectedAssignee && selectedAssignee !== "All"
            ? typeof selectedAssignee === "object"
              ? selectedAssignee.id === "unassigned"
                ? "unassigned"
                : selectedAssignee.id
              : selectedAssignee === "Unassigned"
              ? "unassigned"
              : selectedAssignee
            : null,

        work_type: selectedWorkType !== "All" ? selectedWorkType : null,
        label: selectedLabel !== "All" ? selectedLabel : null,
      };

      // Remove null values to keep URL clean
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(
          ([_, value]) => value !== null && value !== undefined
        )
      );

      const columnsData = await fetchKanbanColumn(token, id);
      const tasksFilteredData = await fetchTasksWithFilters(token, id, cleanFilters);
      const tasksData = tasksFilteredData.results || [];

      const sortedColumns = columnsData
        .slice()
        .sort((a, b) => a.position - b.position);

      // Update available statuses from columns
      setAvailableFilters((prev) => ({
        ...prev,
        statuses: [
          { id: "all", name: "All" },
          ...sortedColumns.map((col) => ({
            id: col.id,
            name: col.column_name,
          })),
        ],
      }));

      setColumns(sortedColumns);

      // Update available assignees from tasks
      const uniqueAssigneesMap = new Map();

      tasksData.forEach((task) => {
        if (task.assignees && task.assignees.length > 0) {
          task.assignees.forEach((assignee) => {
            if (
              assignee.id &&
              assignee.username &&
              !uniqueAssigneesMap.has(assignee.id)
            ) {
              uniqueAssigneesMap.set(assignee.id, {
                id: assignee.id,
                name: assignee.username,
              });
            }
          });
        }
      });

      // Convert map values to array
      const uniqueAssignees = [
        { id: "all", name: "All" },
        { id: "unassigned", name: "Unassigned" },
        ...Array.from(uniqueAssigneesMap.values()),
      ];

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: uniqueAssignees,
      }));

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: ["All", ...Array.from(uniqueAssignees)],
      }));

      // Set tasks with status information
      const tasksWithStatuses = tasksData.map((task) => {
        const column = sortedColumns.find((col) => col.id === task.column);
        return {
          ...task,
          status: column ? column.column_name : "No Status",
          column_name: column ? column.column_name : "No Status",
        };
      });

      setTasks(tasksWithStatuses);
    } catch (error) {
      console.error("❌ Failed to fetch data:", error);
      Swal.fire("Error", "Failed to load board data", "error");
    } finally {
      setIsLoading(false);
    }
  }, [
    id,
    token,
    searchTerm,
    selectedAssignee,
    selectedPriority,
    selectedStatus,
    selectedWorkType,
    selectedLabel,
  ]);

  // Load data when filters change
  useEffect(() => {
    if (id && token) {
     
      loadData();
    }
  }, [
    id,
    token,
    searchTerm,
    selectedAssignee,
    selectedPriority,
    selectedStatus,
    selectedWorkType,
    selectedLabel,
    loadData,
  ]);

  // Click outside modal handler
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setTaskModal(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ==================== FILTER HANDLERS ====================
  const handleClearAllFilters = () => {
    setSearchTerm("");
    setSelectedAssignee("All");
    setSelectedPriority("All");
    setSelectedStatus("All");
    setSelectedWorkType("All");
    setSelectedLabel("All");
    setSortColumn(null);
    setSortDirection(null);
    setDateRange({ from: null, to: null });
  };

  const handleRemoveFilter = (filterType) => {
    switch (filterType) {
      case "search":
        setSearchTerm("");
        break;
      case "assignee":
        setSelectedAssignee("All");
        break;
      case "priority":
        setSelectedPriority("All");
        break;
      case "status":
        setSelectedStatus("All");
        break;
      case "workType":
        setSelectedWorkType("All");
        break;
      case "label":
        setSelectedLabel("All");
        break;
      case "dateRange":
        setDateRange({ from: null, to: null });
        break;
      default:
        break;
    }
  };

  // ==================== SORTING LOGIC ====================
  const getSortedTasks = useMemo(() => {
    let filteredTasks = tasks;

    // Apply date range filter if set
    if (dateRange.from || dateRange.to) {
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.due_date) return false;

        const taskDate = new Date(task.due_date);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;

        if (fromDate && toDate) {
          return taskDate >= fromDate && taskDate <= toDate;
        } else if (fromDate) {
          return taskDate >= fromDate;
        } else if (toDate) {
          return taskDate <= toDate;
        }
        return true;
      });
    }

    // Apply column sorting
    if (!sortColumn || !sortDirection) {
      return filteredTasks;
    }

    const sorted = [...filteredTasks].sort((a, b) => {
      let aValue = a[sortColumn];
      let bValue = b[sortColumn];

      // Handle special cases for sorting
      if (sortColumn === "assignee") {
        aValue =
          a.assignees && a.assignees.length > 0 ? a.assignees[0].username : "";
        bValue =
          b.assignees && b.assignees.length > 0 ? b.assignees[0].username : "";
      }

      if (sortColumn === "priority") {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        aValue = priorityOrder[a.priority?.toLowerCase()] || 0;
        bValue = priorityOrder[b.priority?.toLowerCase()] || 0;
      }

      if (aValue === null || aValue === undefined)
        return sortDirection === "asc" ? 1 : -1;
      if (bValue === null || bValue === undefined)
        return sortDirection === "asc" ? -1 : 1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [tasks, sortColumn, sortDirection, dateRange]);

  const renderSortIndicator = (column) => {
    if (sortColumn === column) {
      return sortDirection === "asc" ? (
        <ChevronUp size={14} className="inline ml-1" />
      ) : (
        <ChevronDown size={14} className="inline ml-1" />
      );
    }
    return (
      <ArrowUpDown
        size={14}
        className="inline ml-1 opacity-50 group-hover:opacity-100 transition-opacity"
      />
    );
  };

  const SortPopover = ({ column, label, options }) => {
    const [showDateRange, setShowDateRange] = useState(false);
    const [localRange, setLocalRange] = useState({ from: "", to: "" });

    const handleApplyDateRange = () => {
      setSortColumn(null);
      setSortDirection(null);
      setDateRange({
        from: localRange.from || null,
        to: localRange.to || null,
      });
      setShowDateRange(false);
    };

    const handleClearDateRange = () => {
      setLocalRange({ from: "", to: "" });
      setDateRange({ from: null, to: null });
      setShowDateRange(false);
    };

    return (
      <Popover className="relative">
        <PopoverButton className="inline-flex items-center group focus:outline-none hover:text-gray-700 transition-colors">
          {label}
          {renderSortIndicator(column)}
        </PopoverButton>

        <PopoverPanel className="absolute z-20 mt-2 w-64 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1 text-sm text-gray-700">
            {options.map((option) =>
              option.direction !== "date" ? (
                <button
                  key={option.direction}
                  onClick={() => {
                    setSortColumn(column);
                    setSortDirection(option.direction);
                    setShowDateRange(false);
                    setDateRange({ from: null, to: null });
                  }}
                  className="group flex w-full items-center px-4 py-2 hover:bg-gray-100 text-left"
                >
                  {option.label}
                </button>
              ) : (
                <button
                  key="date-range"
                  onClick={() => setShowDateRange((prev) => !prev)}
                  className="group flex w-full items-center px-4 py-2 hover:bg-gray-100 text-left"
                >
                  📅 Filter by Date Range
                </button>
              )
            )}

            {showDateRange && (
              <div className="px-4 py-3 border-t border-gray-100 space-y-2">
                <div className="flex flex-col space-y-1">
                  <label className="text-xs text-gray-600">From:</label>
                  <input
                    type="date"
                    value={localRange.from}
                    onChange={(e) =>
                      setLocalRange((prev) => ({
                        ...prev,
                        from: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-xs text-gray-600">To:</label>
                  <input
                    type="date"
                    value={localRange.to}
                    onChange={(e) =>
                      setLocalRange((prev) => ({ ...prev, to: e.target.value }))
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    className="text-xs text-gray-500 hover:underline"
                    onClick={handleClearDateRange}
                  >
                    Clear
                  </button>
                  <button
                    className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                    onClick={handleApplyDateRange}
                  >
                    Apply Range
                  </button>
                </div>
              </div>
            )}

            <div className="my-1 border-t border-gray-100" />

            <button
              onClick={() => {
                setSortColumn(null);
                setSortDirection(null);
                setDateRange({ from: null, to: null });
                setShowDateRange(false);
                setLocalRange({ from: "", to: "" });
              }}
              className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
            >
              Clear Sorting
            </button>
          </div>
        </PopoverPanel>
      </Popover>
    );
  };

  // Check if any filters are active
  const hasActiveFilters =
    searchTerm ||
    selectedAssignee !== "All" ||
    selectedPriority !== "All" ||
    selectedStatus !== "All" ||
    selectedWorkType !== "All" ||
    selectedLabel !== "All" ||
    dateRange.from ||
    dateRange.to;

  // ==================== JSX RENDERING ====================
  return (
    <div className="w-full flex-1 overflow-x-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Header with Filters and Controls */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <FilterSection
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedAssignee={selectedAssignee}
              setSelectedAssignee={setSelectedAssignee}
              selectedPriority={selectedPriority}
              setSelectedPriority={setSelectedPriority}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              selectedWorkType={selectedWorkType}
              setSelectedWorkType={setSelectedWorkType}
              selectedLabel={selectedLabel}
              setSelectedLabel={setSelectedLabel}
              availableFilters={availableFilters}
            />
            <BoardControls groupBy={groupBy} setGroupBy={setGroupBy} />
          </div>

          {/* Active Filters Display */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              {hasActiveFilters && (
                <>
                  <span className="text-sm text-gray-600 font-medium">
                    Active filters:
                  </span>

                  {searchTerm && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                      Search: "{searchTerm}"
                      <button
                        onClick={() => handleRemoveFilter("search")}
                        className="ml-1 hover:text-blue-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {selectedAssignee !== "All" && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      Assignee: {selectedAssignee}
                      <button
                        onClick={() => handleRemoveFilter("assignee")}
                        className="ml-1 hover:text-green-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {selectedPriority !== "All" && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                      Priority: {selectedPriority}
                      <button
                        onClick={() => handleRemoveFilter("priority")}
                        className="ml-1 hover:text-yellow-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {selectedStatus !== "All" && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                      Status: {selectedStatus}
                      <button
                        onClick={() => handleRemoveFilter("status")}
                        className="ml-1 hover:text-purple-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {selectedWorkType !== "All" && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-indigo-100 text-indigo-800">
                      Work Type: {selectedWorkType}
                      <button
                        onClick={() => handleRemoveFilter("workType")}
                        className="ml-1 hover:text-indigo-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {selectedLabel !== "All" && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-pink-100 text-pink-800">
                      Label: {selectedLabel}
                      <button
                        onClick={() => handleRemoveFilter("label")}
                        className="ml-1 hover:text-pink-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {(dateRange.from || dateRange.to) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-orange-100 text-orange-800">
                      Date:{" "}
                      {dateRange.from
                        ? new Date(dateRange.from).toLocaleDateString()
                        : "Any"}{" "}
                      -{" "}
                      {dateRange.to
                        ? new Date(dateRange.to).toLocaleDateString()
                        : "Any"}
                      <button
                        onClick={() => handleRemoveFilter("dateRange")}
                        className="ml-1 hover:text-orange-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  <button
                    onClick={handleClearAllFilters}
                    className="text-xs text-red-600 hover:text-red-800 font-medium px-2 py-1 hover:bg-red-50 rounded"
                  >
                    Clear All
                  </button>
                </>
              )}
            </div>

            <div className="text-sm text-gray-500">
              {isLoading ? (
                <span className="animate-pulse">Loading tasks...</span>
              ) : (
                `${getSortedTasks.length} task${
                  getSortedTasks.length !== 1 ? "s" : ""
                } found`
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Table */}
      <div className="overflow-x-auto pt-4 rounded-lg shadow-sm">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-2 text-gray-600">Loading tasks...</span>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">
                  <SortPopover
                    column="title"
                    label="Title"
                    options={[
                      { label: "Sort A-Z", direction: "asc" },
                      { label: "Sort Z-A", direction: "desc" },
                    ]}
                  />
                </th>
                <th className="px-6 py-3">
                  <SortPopover
                    column="status"
                    label="Status"
                    options={[
                      { label: "Sort A-Z", direction: "asc" },
                      { label: "Sort Z-A", direction: "desc" },
                    ]}
                  />
                </th>
                <th className="px-6 py-3">
                  <SortPopover
                    column="assignee"
                    label="Assignee"
                    options={[
                      { label: "Sort A-Z", direction: "asc" },
                      { label: "Sort Z-A", direction: "desc" },
                    ]}
                  />
                </th>
                <th className="px-6 py-3">
                  <SortPopover
                    column="due_date"
                    label="Due Date"
                    options={[
                      { label: "Sort oldest - newest", direction: "asc" },
                      { label: "Sort newest - oldest", direction: "desc" },
                      { label: "Sort by date", direction: "date" },
                    ]}
                  />
                </th>
                <th className="px-6 py-3">
                  <SortPopover
                    column="priority"
                    label="Priority"
                    options={[
                      { label: "Sort Low - High", direction: "asc" },
                      { label: "Sort High - Low", direction: "desc" },
                    ]}
                  />
                </th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {getSortedTasks.length > 0 ? (
                getSortedTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-gray-800 font-medium">
                      {task.title}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {task.column_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {task.assignees && task.assignees.length > 0 ? (
                        task.assignees.map((a) => a.username).join(", ")
                      ) : (
                        <span className="text-gray-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {task.due_date
                        ? new Date(task.due_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityClasses(
                          task.priority
                        )}`}
                      >
                        {task.priority
                          ? task.priority.charAt(0).toUpperCase() +
                            task.priority.slice(1)
                          : "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setTaskModal(task)}
                          title="Edit Task"
                          className="text-gray-500 hover:text-blue-500 transition-colors p-1 rounded hover:bg-blue-50"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={async () => {
                            const confirmed = await Swal.fire({
                              title: "Delete Task?",
                              text: "Are you sure you want to delete this task?",
                              icon: "warning",
                              showCancelButton: true,
                              confirmButtonText: "Yes, delete it!",
                              cancelButtonText: "Cancel",
                              confirmButtonColor: "#dc2626",
                            });

                            if (confirmed.isConfirmed) {
                              try {
                                await deleteTask(task.id);
                                setTasks((prev) =>
                                  prev.filter((t) => t.id !== task.id)
                                );
                                Swal.fire({
                                  toast: true,
                                  icon: "success",
                                  title: "Task deleted successfully",
                                  timer: 1500,
                                  position: "top-end",
                                  showConfirmButton: false,
                                });
                              } catch (error) {
                                console.error("Delete error:", error);
                                Swal.fire(
                                  "Error",
                                  "Failed to delete task",
                                  "error"
                                );
                              }
                            }
                          }}
                          title="Delete Task"
                          className="text-gray-500 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <div className="text-gray-400 mb-2">
                        {hasActiveFilters
                          ? "No tasks match your filters"
                          : "No tasks found"}
                      </div>
                      {hasActiveFilters && (
                        <button
                          onClick={handleClearAllFilters}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Clear all filters to see all tasks
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {/* Create Row */}
              {!showCreateForm && (
                <tr className="border-t border-gray-200">
                  <td colSpan={6}>
                    <button
                      className="w-full text-left px-6 py-4 text-gray-900 hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors group"
                      onClick={() => setShowCreateForm(true)}
                    >
                      <Plus
                        size={18}
                        className="text-gray-400 group-hover:text-gray-600"
                      />
                      Create New Task
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* TaskForm inline after Create button */}
      {showCreateForm && (
        <div className="p-4 bg-white border-t border-gray-200 rounded-b-lg shadow-sm">
          <TaskForm
            onAdd={async (taskData) => {
              await addTask(defaultColumnId, taskData);
              setShowCreateForm(false);
              loadData();
            }}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {/* Task Modal */}
      {taskModal && (
        <TaskModal
          task={taskModal}
          projectId={id}
          onClose={() => {
            setTaskModal(null);
            loadData();
          }}
          modalRef={modalRef}
        />
      )}
    </div>
  );
};

export default TaskList;
