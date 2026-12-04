// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useParams } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import NavigationTabs from "@/features/board/components/NavigationTabs";
import KanbanSidebar from "@/features/board/components/KanbanSidebar";
import TaskList from "@/features/board/components/TaskList";
import BoardControls from "@/features/board/components/BoardControls";
import FilterSection from "@/features/board/components/FilterSection";
import KanbanBoardView from "@/features/board/components/KanbanBoardView";
import TaskModal from "@/features/board/components/TaskModal";
import CalendarKanbanView from "@/features/board/components/CalendarKanbanView";
import { toast } from "@/shared/components/feedback/Toast";

import { BoardProvider } from "@/features/board/context/BoardContext";
import {
  fetchKanbanColumn,
  fetchTasksWithFilters,
  fetchProjectById,
} from "@/shared/api";
import { ChevronUp, ChevronDown, ArrowUpDown, X } from "lucide-react";

const KanbanBoardContent = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [activeView, setActiveView] = useState("Board");
  const [headerTitle, setHeaderTitle] = useState("");
  const [taskModal, setTaskModal] = useState<any>(null);
  const [columns, setColumns] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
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
  const [sortColumn, setSortColumn] = useState<any>(null);
  const [sortDirection, setSortDirection] = useState<any>(null);

  const modalRef = useRef<any>(null);

  // ==================== DATA FETCHING ====================
  const loadData = useCallback(async () => {
    if (!id || !token) return;
    setIsLoading(true);

    try {
      const filters = {
        search: searchTerm.trim() || null,
        priority: selectedPriority !== "All" ? selectedPriority.toLowerCase() : null,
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

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== null && value !== undefined)
      );

      const columnsData = await fetchKanbanColumn(token, id);
      const tasksFilteredData = await fetchTasksWithFilters(token, id, cleanFilters);
      const tasksData = tasksFilteredData.results || [];
      const projectData = await fetchProjectById(token, id);
      setHeaderTitle(projectData.project_name);

      const sortedColumns = columnsData.slice().sort((a, b) => a.position - b.position);

      setAvailableFilters((prev) => ({
        ...prev,
        statuses: [
          { id: "all", name: "All" },
          ...sortedColumns.map((col) => ({ id: col.id, name: col.column_name })),
        ],
      }));

      setColumns(sortedColumns);

      const uniqueAssigneesMap = new Map();
      tasksData.forEach((task) => {
        if (task.assignees && task.assignees.length > 0) {
          task.assignees.forEach((assignee) => {
            if (assignee.id && assignee.username && !uniqueAssigneesMap.has(assignee.id)) {
              uniqueAssigneesMap.set(assignee.id, { id: assignee.id, name: assignee.username });
            }
          });
        }
      });

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: [
          { id: "all", name: "All" },
          { id: "unassigned", name: "Unassigned" },
          ...Array.from(uniqueAssigneesMap.values()),
        ],
      }));

      const tasksWithStatuses = tasksData.map((task) => {
        const column = sortedColumns.find((col) => col.id === task.column);
        return {
          ...task,
          status: column ? column.column_name : "No Status",
          column_name: column ? column.column_name : "No Status",
        };
      });

      setTasks(tasksWithStatuses);

      // ── Toast: success when tasks load ──
      if (tasksData.length > 0) {
        toast.success(
          "Board Loaded",
          `${tasksData.length} task${tasksData.length !== 1 ? "s" : ""} loaded successfully.`
        );
      }
    } catch (error) {
      console.error("❌ Failed to fetch data:", error);
      // ── Toast: error instead of Swal ──
      toast.error("Error", "Failed to load board data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [id, token, searchTerm, selectedAssignee, selectedPriority, selectedStatus, selectedWorkType, selectedLabel]);

  useEffect(() => {
    if (id && token) loadData();
  }, [id, token, searchTerm, selectedAssignee, selectedPriority, selectedStatus, selectedWorkType, selectedLabel, loadData]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) setTaskModal(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ==================== SORTING ====================
  const getSortedTasks = useMemo(() => {
    let filteredTasks = tasks;

    if (dateRange.from || dateRange.to) {
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;
        if (fromDate && toDate) return taskDate >= fromDate && taskDate <= toDate;
        else if (fromDate) return taskDate >= fromDate;
        else if (toDate) return taskDate <= toDate;
        return true;
      });
    }

    if (!sortColumn || !sortDirection) return filteredTasks;

    return [...filteredTasks].sort((a, b) => {
      let aValue = a[sortColumn];
      let bValue = b[sortColumn];

      if (sortColumn === "assignee") {
        aValue = a.assignees && a.assignees.length > 0 ? a.assignees[0].username : "";
        bValue = b.assignees && b.assignees.length > 0 ? b.assignees[0].username : "";
      }

      if (sortColumn === "priority") {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        aValue = priorityOrder[a.priority?.toLowerCase()] || 0;
        bValue = priorityOrder[b.priority?.toLowerCase()] || 0;
      }

      if (aValue === null || aValue === undefined) return sortDirection === "asc" ? 1 : -1;
      if (bValue === null || bValue === undefined) return sortDirection === "asc" ? -1 : 1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [tasks, sortColumn, sortDirection, dateRange]);

  const renderSortIndicator = (column) => {
    if (sortColumn === column) {
      return sortDirection === "asc"
        ? <ChevronUp size={14} className="inline ml-1 text-blue-500" />
        : <ChevronDown size={14} className="inline ml-1 text-blue-500" />;
    }
    return <ArrowUpDown size={14} className="inline ml-1 opacity-30 group-hover:opacity-70 transition-opacity" />;
  };

  const hasActiveFilters =
    searchTerm ||
    selectedAssignee !== "All" ||
    selectedPriority !== "All" ||
    selectedStatus !== "All" ||
    selectedWorkType !== "All" ||
    selectedLabel !== "All" ||
    dateRange.from ||
    dateRange.to;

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
    toast.success("Filters Cleared", "All filters have been reset.");
  };

  const handleRemoveFilter = (type) => {
    if (type === "search") setSearchTerm("");
    if (type === "assignee") setSelectedAssignee("All");
    if (type === "priority") setSelectedPriority("All");
    if (type === "status") setSelectedStatus("All");
    if (type === "workType") setSelectedWorkType("All");
    if (type === "label") setSelectedLabel("All");
    if (type === "dateRange") setDateRange({ from: null, to: null });
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <KanbanSidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ {headerTitle}
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">

          {/* Navigation Tabs */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 mb-5 shadow-sm">
            <NavigationTabs activeView={activeView} setActiveView={setActiveView} />
          </div>

          {/* List View */}
          {activeView === "List" && <TaskList tasks={getSortedTasks} />}

          {/* Board View */}
          {activeView === "Board" && (
            <>
              {/* Filter Bar */}
              <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 mb-5 shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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

                {/* Active Filter Chips */}
                {hasActiveFilters && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Active:
                    </span>

                    {searchTerm && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Search: "{searchTerm}"
                        <button onClick={() => handleRemoveFilter("search")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {selectedAssignee !== "All" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Assignee: {typeof selectedAssignee === "object" ? selectedAssignee.name : selectedAssignee}
                        <button onClick={() => handleRemoveFilter("assignee")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {selectedPriority !== "All" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Priority: {selectedPriority}
                        <button onClick={() => handleRemoveFilter("priority")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {selectedStatus !== "All" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Status: {typeof selectedStatus === "object" ? selectedStatus.name : selectedStatus}
                        <button onClick={() => handleRemoveFilter("status")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {selectedWorkType !== "All" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Work Type: {selectedWorkType}
                        <button onClick={() => handleRemoveFilter("workType")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {selectedLabel !== "All" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Label: {selectedLabel}
                        <button onClick={() => handleRemoveFilter("label")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}
                    {(dateRange.from || dateRange.to) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        Date: {dateRange.from ? new Date(dateRange.from).toLocaleDateString() : "Any"} – {dateRange.to ? new Date(dateRange.to).toLocaleDateString() : "Any"}
                        <button onClick={() => handleRemoveFilter("dateRange")} className="hover:text-blue-900 ml-0.5">
                          <X size={10} />
                        </button>
                      </span>
                    )}

                    <button
                      onClick={handleClearAllFilters}
                      className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition px-2 py-1 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-200"
                    >
                      Clear All
                    </button>

                    <span className="ml-auto text-[10px] font-bold text-slate-400">
                      {isLoading ? (
                        <span className="animate-pulse">Loading...</span>
                      ) : (
                        `${getSortedTasks.length} task${getSortedTasks.length !== 1 ? "s" : ""} found`
                      )}
                    </span>
                  </div>
                )}

                {/* Task count when no filters */}
                {!hasActiveFilters && (
                  <div className="mt-2 flex justify-end">
                    <span className="text-[10px] font-bold text-slate-400">
                      {isLoading ? (
                        <span className="animate-pulse">Loading...</span>
                      ) : (
                        `${getSortedTasks.length} task${getSortedTasks.length !== 1 ? "s" : ""} found`
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Kanban Board */}
              <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
                <KanbanBoardView setTaskModal={setTaskModal} tasks={getSortedTasks} />
              </div>

              {taskModal && (
                <TaskModal task={taskModal} onClose={() => setTaskModal(null)} />
              )}
            </>
          )}

          {/* Calendar View */}
          {activeView === "Calendar" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
              <CalendarKanbanView />
            </div>
          )}

          {/* Placeholder Views */}
          {activeView === "Timeline" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-4xl opacity-30">📅</span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Timeline View</p>
              <p className="text-xs text-slate-400">Coming soon.</p>
            </div>
          )}
          {activeView === "Pages" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-4xl opacity-30">📄</span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pages View</p>
              <p className="text-xs text-slate-400">Coming soon.</p>
            </div>
          )}
          {activeView === "Forms" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-4xl opacity-30">📝</span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Forms View</p>
              <p className="text-xs text-slate-400">Coming soon.</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

const KanbanBoard = () => (
  <BoardProvider>
    <KanbanBoardContent />
  </BoardProvider>
);

export default KanbanBoard;