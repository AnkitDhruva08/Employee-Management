import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/header/Header";
import NavigationTabs from "../components/board/NavigationTabs";
import KanbanSidebar from "../components/board/KanbanSidebar";
import TaskList from "../components/board/TaskList";
import BoardControls from "../components/board/BoardControls";
import FilterSection from "../components/board/FilterSection";
import KanbanBoardView from "../components/board/KanbanBoardView";
import TaskModal from "../components/board/TaskModal";
import Swal from "sweetalert2";
import CalendarKanbanView from "../components/board/CalendarKanbanView";


import { BoardProvider } from "../utils/context/BoardContext";
import { fetchKanbanColumn, fetchTasksWithFilters, fetchProjectById } from "../utils/api";
import { ChevronUp, ChevronDown, ArrowUpDown, X } from "lucide-react";

const KanbanBoardContent = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [activeView, setActiveView] = useState("Board");
  const [headerTitle, setHeaderTitle] = useState("");
  const [taskModal, setTaskModal] = useState(null);
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [groupBy, setGroupBy] = useState("Status");
  const [showCreateForm, setShowCreateForm] = useState(false);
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
    assignees: [{ id: "all", name: "All" }],
    priorities: [
      { id: "all", name: "All" },
      { id: "high", name: "High" },
      { id: "medium", name: "Medium" },
      { id: "low", name: "Low" },
    ],
    statuses: [{ id: "all", name: "All" }],
    workTypes: [
      { id: "all", name: "All" },
      { id: "bug", name: "Bug" },
      { id: "feature", name: "Feature" },
      { id: "improvement", name: "Improvement" },
    ],
    labels: [
      { id: "all", name: "All" },
      { id: "frontend", name: "Frontend" },
      { id: "backend", name: "Backend" },
      { id: "devops", name: "DevOps" },
      { id: "research", name: "Research" },
    ],
  });

  // Sorting States
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState(null);

  const modalRef = useRef(null);

  // ==================== DATA FETCHING ====================
  const loadData = useCallback(async () => {
    if (!id || !token) return;
    setIsLoading(true);

    try {
      // Build filters for API
      const filters = {
        search: searchTerm.trim() || null,
        priority:
          selectedPriority !== "All" ? selectedPriority.toLowerCase() : null,

        // Status filter: always by ID
        status:
          selectedStatus && selectedStatus !== "All"
            ? typeof selectedStatus === "object"
              ? selectedStatus.id
              : selectedStatus
            : null,

        // Assignee filter: by ID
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

      // Clean filters
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(
          ([, value]) => value !== null && value !== undefined
        )
      );

      const columnsData = await fetchKanbanColumn(token, id);
      const tasksData = await fetchTasksWithFilters(token, id, cleanFilters);
      const projectData = await fetchProjectById(token, id);
      setHeaderTitle(projectData.project_name);

      const sortedColumns = columnsData
        .slice()
        .sort((a, b) => a.position - b.position);

      // Update available statuses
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

      // Update available assignees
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

      const uniqueAssignees = [
        { id: "all", name: "All" },
        { id: "unassigned", name: "Unassigned" },
        ...Array.from(uniqueAssigneesMap.values()),
      ];

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: uniqueAssignees,
      }));

      // Set tasks with status info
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

  // Reload when filters change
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
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ==================== SORTING ====================
  const getSortedTasks = useMemo(() => {
    let filteredTasks = tasks;

    // Apply date range filter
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

    if (!sortColumn || !sortDirection) {
      return filteredTasks;
    }

    return [...filteredTasks].sort((a, b) => {
      let aValue = a[sortColumn];
      let bValue = b[sortColumn];

      if (sortColumn === "assignee") {
        aValue =
          a.assignees && a.assignees.length > 0
            ? a.assignees[0].username
            : "";
        bValue =
          b.assignees && b.assignees.length > 0
            ? b.assignees[0].username
            : "";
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

  // ==================== CLEAR FILTERS ====================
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

  return (
    <div className="w-full min-h-screen flex flex-col lg:flex-row bg-gray-50">
      <KanbanSidebar />

      <div className="flex-1 flex flex-col">
        <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text">
                Project: {headerTitle}
              </span>
              <span className="text-sm text-blue-400 tracking-wide">
                ✦ Kanban Board ✦
              </span>
            </div>
          }
        />

        <main className="flex-1 overflow-x-auto mt-2 p-4">
          <NavigationTabs activeView={activeView} setActiveView={setActiveView} />

          {activeView === "List" && <TaskList tasks={getSortedTasks} />}
          {activeView === "Board" && (
            <div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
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
                <BoardControls onClearFilters={handleClearAllFilters} />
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

              <KanbanBoardView setTaskModal={setTaskModal} tasks={getSortedTasks} />

              {taskModal && (
                <TaskModal task={taskModal} onClose={() => setTaskModal(null)} />
              )}
            </div>
          )}

          {activeView === "Calendar" && <div><CalendarKanbanView/></div>}
          {activeView === "Timeline" && <div>Timeline View</div>}
          {activeView === "Pages" && <div>Pages View</div>}
          {activeView === "Forms" && <div>Forms View</div>}
        </main>
      </div>
    </div>
  );
};

const KanbanBoard = () => (
  <BoardProvider>
    <KanbanBoardContent />
  </BoardProvider>
);

export default KanbanBoard;
