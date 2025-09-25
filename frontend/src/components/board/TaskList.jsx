import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Edit3, Trash2, Plus, ChevronDown, ChevronUp, ArrowUpDown } from "lucide-react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import Swal from "sweetalert2";
import FilterSection from "./FilterSection";
import BoardControls from "./BoardControls";
import { fetchKanbanColumns, fetchTasksWithFilters } from "@/utils/api";
// import TaskModal from "./modal/TaskModal";
import TaskForm from "./TaskForm";

const TaskList = ({ addTask, deleteTask }) => {
  const router = useRouter();
  const { id } = router.query;
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // ==================== STATE MANAGEMENT ====================
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [groupBy, setGroupBy] = useState("Status");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [taskModal, setTaskModal] = useState(null);

  const [selectedSort, setSelectedSort] = useState({ column: "due_date", direction: "asc" });
const [dateRange, setDateRange] = useState({ from: null, to: null });
  
  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedWorkType, setSelectedWorkType] = useState("All");
  const [selectedLabel, setSelectedLabel] = useState("All");
  const [availableFilters, setAvailableFilters] = useState({
    assignees: [],
    priorities: ["high", "medium", "low"],
    statuses: [],
    workTypes: ["Bug", "Feature", "Improvement"],
    labels: ["Frontend", "Backend", "DevOps", "Research"],
  });

  // Sorting States
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState(null); // 'asc', 'desc'

  // ==================== REFS ====================
  const modalRef = useRef(null);

  // ==================== DATA FETCHING AND PROCESSING ====================
  const defaultColumnId = columns.length > 0 ? columns[0].id : null;

  const loadData = useCallback(async () => {
    if (!id || !token) return;

    const filters = {
      assignee: selectedAssignee !== "All" ? selectedAssignee : null,
      priority: selectedPriority !== "All" ? selectedPriority : null,
      status: selectedStatus !== "All" ? selectedStatus : null,
      search: searchTerm.trim() !== "" ? searchTerm : null,
    };

    try {
      const columnsData = await fetchKanbanColumns(token, id);
      const tasksData = await fetchTasksWithFilters(token, id, filters);

      const sortedColumns = columnsData.columns.slice().sort((a, b) => a.position - b.position);
      setAvailableFilters((prev) => ({
        ...prev,
        statuses: ["All", ...sortedColumns.map((col) => col.column_name)],
      }));
      setColumns(sortedColumns);

      const tasksWithStatuses = tasksData.map(task => {
        const column = sortedColumns.find(col => col.id === task.column_id);
        return {
          ...task,
          status: column ? column.column_name : 'No Status'
        };
      });
      setTasks(tasksWithStatuses);

      const uniqueAssignees = new Set(tasksData.map(task => task.assignee).filter(Boolean));
      setAvailableFilters((prev) => ({
        ...prev,
        assignees: ["All", "Unassigned", ...Array.from(uniqueAssignees)],
      }));

    } catch (error) {
      console.error("Failed to fetch data:", error);
      Swal.fire("Error", "Failed to load board data", "error");
    }
  }, [id, token, selectedAssignee, selectedPriority, selectedStatus, searchTerm]);

  useEffect(() => {
    if (id && token) {
      loadData();
    }
  }, [id, token, loadData]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setTaskModal(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ==================== SORTING LOGIC ====================
  const handleSort = (column, direction) => {
    setSortColumn(column);
    setSortDirection(direction);
  };

  const getSortedTasks = useMemo(() => {
    if (!sortColumn || !sortDirection) {
      return tasks;
    }

    const sorted = [...tasks].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (aValue === null || aValue === undefined) return sortDirection === 'asc' ? 1 : -1;
      if (bValue === null || bValue === undefined) return sortDirection === 'asc' ? -1 : 1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sorted;
  }, [tasks, sortColumn, sortDirection]);

  // ==================== HELPER RENDER FUNCTIONS ====================
  const getPriorityIcon = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return <span className="w-2 h-2 bg-red-500 rounded-full mr-2 inline-block" />;
      case "medium":
        return <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 inline-block" />;
      case "low":
        return <span className="w-2 h-2 bg-gray-400 rounded-full mr-2 inline-block" />;
      default:
        return null;
    }
  };

  const renderSortIndicator = (column) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp size={14} className="inline ml-1" />
      ) : (
        <ChevronDown size={14} className="inline ml-1" />
      );
    }
    return <ArrowUpDown size={14} className="inline ml-1 opacity-50 group-hover:opacity-100 transition-opacity" />;
  };
  
  const SortPopover = ({ column, label, options }) => {
    const [showDateRange, setShowDateRange] = useState(false);
    const [localRange, setLocalRange] = useState({ from: "", to: "" });
  
    return (
      <Popover className="relative">
        <PopoverButton className="inline-flex items-center group focus:outline-none">
          {label}
          {renderSortIndicator(column)}
        </PopoverButton>
  
        <PopoverPanel className="absolute z-10 mt-2 w-64 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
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
                  className="group flex w-full items-center px-4 py-2 hover:bg-gray-100"
                >
                  {option.label}
                </button>
              ) : (
                <button
                  key="date-range"
                  onClick={() => setShowDateRange((prev) => !prev)}
                  className="group flex w-full items-center px-4 py-2 hover:bg-gray-100"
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
                      setLocalRange((prev) => ({ ...prev, from: e.target.value }))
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
                    onClick={() => {
                      setLocalRange({ from: "", to: "" });
                      setDateRange({ from: null, to: null });
                    }}
                  >
                    Clear
                  </button>
                  <button
                    className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                    onClick={() => {
                      setSortColumn(null);
                      setSortDirection(null);
                      setDateRange(localRange);
                    }}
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
              className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              Clear All
            </button>
          </div>
        </PopoverPanel>
      </Popover>
    );
  };
  

  // ==================== JSX RENDERING ====================
  return (
    <div className="w-full flex-1 overflow-x-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Header with Filters and Controls */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-between">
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
        </div>
      </div>
      
      {/* Task Table */}
      <div className="overflow-x-auto pt-4 rounded-lg shadow-sm">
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
                    { label: "Sort oldest - newest", direction: "asc" },
                    { label: "Sort newest - oldest", direction: "desc" },
                  ]}
                />
              </th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {getSortedTasks.length > 0 ? (
              getSortedTasks.map((task) => (
                <tr key={task.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800 font-medium">{task.title}</td>
                  <td className="px-6 py-4 text-gray-700">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {task.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {task.assignee || "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {task.due_date?.slice(0, 10) || "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    <span className="flex items-center capitalize">
                      {getPriorityIcon(task.priority)}
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setTaskModal(task)}
                        title="Edit Task"
                        className="text-gray-500 hover:text-blue-500 transition-colors"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => deleteTask(task.id, loadData)}
                        title="Delete Task"
                        className="text-gray-500 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No tasks found.
                </td>
              </tr>
            )}
            
            {/* Create Row */}
            {!showCreateForm && (
              <tr className="border-t border-gray-200">
                <td colSpan={6}>
                  <button
                    className="w-full text-left px-6 py-3 text-gray-900 hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors"
                    onClick={() => setShowCreateForm(true)}
                  >
                    <Plus size={18} /> Create New Task
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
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
      {/* {taskModal && (
        <TaskModal
          task={taskModal}
          projectId={id}
          onClose={() => {
            setTaskModal(null);
            loadData();
          }}
          modalRef={modalRef}
        />
      )} */}
    </div>
  );
};

export default TaskList;