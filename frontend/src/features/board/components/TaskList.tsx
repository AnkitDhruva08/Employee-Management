// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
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
  Filter,
  Layers,
} from "lucide-react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import FilterSection from "@/features/board/components/FilterSection";
import BoardControls from "@/features/board/components/BoardControls";
import { fetchKanbanColumn, fetchTasksWithFilters } from "@/shared/api";
import TaskForm from "@/features/board/components/TaskForm";
import TaskModal from "@/features/board/components/TaskModal";
import { getPriorityClasses } from "@/features/board/components/TaskConfig";
import { BoardContext } from "@/features/board/context/BoardContext";
import { toast } from "@/shared/components/feedback/Toast";

const TaskList = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");
  const { addTask, deleteTask } = useContext(BoardContext);

  // ==================== STATE MANAGEMENT ====================
  const [columns, setColumns] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [groupBy, setGroupBy] = useState("Status");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [taskModal, setTaskModal] = useState<any>(null);
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const [isLoading, setIsLoading] = useState(false);
  const [taskDeletingId, setTaskDeletingId] = useState<any>(null);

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
  const [sortColumn, setSortColumn] = useState<any>(null);
  const [sortDirection, setSortDirection] = useState<any>(null);

  // ==================== REFS ====================
  const modalRef = useRef<any>(null);

  // ==================== DATA FETCHING ====================
  const defaultColumnId = columns.length > 0 ? columns[0].id : null;

  const loadData = useCallback(async () => {
    if (!id || !token) return;

    setIsLoading(true);
    try {
      const filters = {
        search: searchTerm.trim() || null,
        priority: selectedPriority !== "All" ? selectedPriority.toLowerCase() : null,
        status: selectedStatus && selectedStatus !== "All" ? (typeof selectedStatus === "object" ? selectedStatus.id : selectedStatus) : null,
        assignee: selectedAssignee && selectedAssignee !== "All"
          ? (typeof selectedAssignee === "object" ? (selectedAssignee.id === "unassigned" ? "unassigned" : selectedAssignee.id) : (selectedAssignee === "Unassigned" ? "unassigned" : selectedAssignee))
          : null,
        work_type: selectedWorkType !== "All" ? selectedWorkType : null,
        label: selectedLabel !== "All" ? selectedLabel : null,
      };

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== null && value !== undefined)
      );

      const columnsData = await fetchKanbanColumn(token, id);
      const tasksFilteredData = await fetchTasksWithFilters(token, id, cleanFilters);
      const tasksData = tasksFilteredData.results || [];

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

      const uniqueAssignees = [
        { id: "all", name: "All" },
        { id: "unassigned", name: "Unassigned" },
        ...Array.from(uniqueAssigneesMap.values()),
      ];

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: uniqueAssignees,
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
    } catch (error) {
      console.error("Failed to fetch layout vectors:", error);
      toast.error("Board Synchronization Sync Fail", "Unable to correctly resolve project task arrays.");
    } finally {
      setIsLoading(false);
    }
  }, [id, token, searchTerm, selectedAssignee, selectedPriority, selectedStatus, selectedWorkType, selectedLabel]);

  useEffect(() => {
    if (id && token) {
      loadData();
    }
  }, [id, token, searchTerm, selectedAssignee, selectedPriority, selectedStatus, selectedWorkType, selectedLabel, loadData]);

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
    toast.success("Filters Cleared", "Workspace search context matrix has been completely restored.");
  };

  const handleRemoveFilter = (filterType) => {
    switch (filterType) {
      case "search": setSearchTerm(""); break;
      case "assignee": setSelectedAssignee("All"); break;
      case "priority": setSelectedPriority("All"); break;
      case "status": setSelectedStatus("All"); break;
      case "workType": setSelectedWorkType("All"); break;
      case "label": setSelectedLabel("All"); break;
      case "dateRange": setDateRange({ from: null, to: null }); break;
      default: break;
    }
  };

  // ==================== SORTING LOGIC ====================
  const getSortedTasks = useMemo(() => {
    let filteredTasks = tasks;

    if (dateRange.from || dateRange.to) {
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        const fromDate = dateRange.from ? new Date(dateRange.from) : null;
        const toDate = dateRange.to ? new Date(dateRange.to) : null;

        if (fromDate && toDate) return taskDate >= fromDate && taskDate <= toDate;
        if (fromDate) return taskDate >= fromDate;
        if (toDate) return taskDate <= toDate;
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
      return sortDirection === "asc" ? (
        <ChevronUp size={13} className="inline ml-1.5 text-blue-500" />
      ) : (
        <ChevronDown size={13} className="inline ml-1.5 text-blue-500" />
      );
    }
    return <ArrowUpDown size={13} className="inline ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />;
  };

  const inlineHandleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setTaskDeletingId(null);
      toast.success("Task Erased", "Selected item workspace logs completely cleared.");
    } catch (error) {
      console.error("Destruction exception error:", error);
      toast.error("Execution Defect", "An issue occurred while writing structural data mutations.");
    }
  };

  const SortPopover = ({ column, label, options }: any) => {
    const [showDateRange, setShowDateRange] = useState(false);
    const [localRange, setLocalRange] = useState({ from: "", to: "" });

    return (
      <Popover className="relative">
        <PopoverButton className="inline-flex items-center group focus:outline-none hover:text-slate-800 transition-colors tracking-wider font-bold text-[11px] uppercase text-slate-400">
          {label}
          {renderSortIndicator(column)}
        </PopoverButton>

        <PopoverPanel className="absolute left-0 z-30 mt-2 w-60 origin-top-left rounded-xl bg-white p-1 shadow-xl border border-slate-100 focus:outline-none animate-in fade-in zoom-in-95 duration-100">
          <div className="py-1 text-xs font-semibold text-slate-600">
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
                  className="flex w-full items-center px-3 py-2 rounded-lg hover:bg-slate-50 text-left text-slate-700 hover:text-slate-900 transition-colors"
                >
                  {option.label}
                </button>
              ) : (
                <button
                  key="date-range"
                  onClick={() => setShowDateRange((prev) => !prev)}
                  className="flex w-full items-center px-3 py-2 rounded-lg hover:bg-slate-50 text-left text-slate-700 hover:text-slate-900 transition-colors"
                >
                  📅 Filter by Date Range
                </button>
              )
            )}

            {showDateRange && (
              <div className="px-3 py-3 border-t border-slate-100 space-y-2.5 mt-1 bg-slate-50/50 rounded-lg">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">From:</label>
                  <input
                    type="date"
                    value={localRange.from}
                    onChange={(e) => setLocalRange((prev) => ({ ...prev, from: e.target.value }))}
                    className="w-full border border-slate-200 bg-white rounded-lg px-2.5 py-1 text-xs font-medium focus:outline-none focus:border-blue-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">To:</label>
                  <input
                    type="date"
                    value={localRange.to}
                    onChange={(e) => setLocalRange((prev) => ({ ...prev, to: e.target.value }))}
                    className="w-full border border-slate-200 bg-white rounded-lg px-2.5 py-1 text-xs font-medium focus:outline-none focus:border-blue-500/50"
                  />
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <button
                    className="text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
                    onClick={() => {
                      setLocalRange({ from: "", to: "" });
                      setDateRange({ from: null, to: null });
                      setShowDateRange(false);
                    }}
                  >
                    Clear
                  </button>
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] px-3 py-1 rounded-md shadow-sm transition-all"
                    onClick={() => {
                      setSortColumn(null);
                      setSortDirection(null);
                      setDateRange({ from: localRange.from || null, to: localRange.to || null });
                      setShowDateRange(false);
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={() => {
                setSortColumn(null);
                setSortDirection(null);
                setDateRange({ from: null, to: null });
                setShowDateRange(false);
                setLocalRange({ from: "", to: "" });
              }}
              className="flex w-full items-center px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-left font-bold transition-colors"
            >
              Clear Sorting Filters
            </button>
          </div>
        </PopoverPanel>
      </Popover>
    );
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

  return (
    <div className="w-full flex-1 pt-4 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 bg-slate-50/50 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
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

          {/* Active Filtering Badge Rows */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2 flex-wrap">
              {hasActiveFilters && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                    <Filter size={12} className="text-slate-400" /> Filter Criteria:
                  </div>

                  {searchTerm && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-blue-50 border border-blue-100 text-blue-700">
                      Query: "{searchTerm}"
                      <button onClick={() => handleRemoveFilter("search")} className="hover:text-blue-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedAssignee !== "All" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-100 text-emerald-700">
                      Resource: {selectedAssignee}
                      <button onClick={() => handleRemoveFilter("assignee")} className="hover:text-emerald-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedPriority !== "All" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-amber-50 border border-amber-100 text-amber-700">
                      Severity: {selectedPriority}
                      <button onClick={() => handleRemoveFilter("priority")} className="hover:text-amber-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedStatus !== "All" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-purple-50 border border-purple-100 text-purple-700">
                      State: {selectedStatus}
                      <button onClick={() => handleRemoveFilter("status")} className="hover:text-purple-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedWorkType !== "All" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-50 border border-indigo-100 text-indigo-700">
                      Type: {selectedWorkType}
                      <button onClick={() => handleRemoveFilter("workType")} className="hover:text-indigo-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedLabel !== "All" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-100 text-rose-700">
                      Tag: {selectedLabel}
                      <button onClick={() => handleRemoveFilter("label")} className="hover:text-rose-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {(dateRange.from || dateRange.to) && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-orange-50 border border-orange-100 text-orange-700">
                      Window: {dateRange.from ? new Date(dateRange.from).toLocaleDateString() : "Any"} - {dateRange.to ? new Date(dateRange.to).toLocaleDateString() : "Any"}
                      <button onClick={() => handleRemoveFilter("dateRange")} className="hover:text-orange-900 transition-colors ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  <button
                    onClick={handleClearAllFilters}
                    className="text-xs text-rose-600 hover:text-rose-700 font-bold px-2.5 py-1 hover:bg-rose-50 rounded-xl transition-all ml-1"
                  >
                    Flush Arrays
                  </button>
                </>
              )}
            </div>

            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider self-end sm:self-auto flex items-center gap-1.5">
              <Layers size={13} className="text-slate-300" />
              {isLoading ? (
                <span className="animate-pulse text-blue-500">Syncing Records...</span>
              ) : (
                <span>{getSortedTasks.length} Work Node{getSortedTasks.length !== 1 ? "s" : ""} Located</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Structural Table Elements */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-20 space-y-3">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-slate-200 border-b-blue-600"></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Mapping Pipelines...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50/70 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5"><SortPopover column="title" label="Title Descriptor" options={[{ label: "Sort A-Z", direction: "asc" }, { label: "Sort Z-A", direction: "desc" }]} /></th>
                  <th className="px-6 py-3.5"><SortPopover column="status" label="Pipeline Column" options={[{ label: "Sort A-Z", direction: "asc" }, { label: "Sort Z-A", direction: "desc" }]} /></th>
                  <th className="px-6 py-3.5"><SortPopover column="assignee" label="Assigned Operator" options={[{ label: "Sort A-Z", direction: "asc" }, { label: "Sort Z-A", direction: "desc" }]} /></th>
                  <th className="px-6 py-3.5"><SortPopover column="due_date" label="Timeline Target" options={[{ label: "Sort Oldest First", direction: "asc" }, { label: "Sort Newest First", direction: "desc" }, { label: "Sort by Range", direction: "date" }]} /></th>
                  <th className="px-6 py-3.5"><SortPopover column="priority" label="Severity Level" options={[{ label: "Sort Low - High", direction: "asc" }, { label: "Sort High - Low", direction: "desc" }]} /></th>
                  <th className="px-6 py-3.5 text-right font-bold text-[11px] text-slate-400 tracking-widest uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 font-medium text-slate-700">
                {getSortedTasks.length > 0 ? (
                  getSortedTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-slate-800 text-sm max-w-[240px] truncate">
                        {task.title}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100/60 shadow-sm">
                          {task.column_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">
                        {task.assignees && task.assignees.length > 0 ? (
                          task.assignees.map((a) => a.username).join(", ")
                        ) : (
                          <span className="text-slate-400 font-medium italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {task.due_date ? new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-lg border shadow-sm ${getPriorityClasses(task.priority)}`}>
                          {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1) : "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {taskDeletingId === task.id ? (
                          <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-100 p-1 rounded-xl animate-fade-in">
                            <span className="text-[10px] font-bold text-rose-700 px-1">Confirm Erase?</span>
                            <button onClick={() => inlineHandleDelete(task.id)} className="bg-rose-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-md hover:bg-rose-700 transition-colors shadow-sm">Yes</button>
                            <button onClick={() => setTaskDeletingId(null)} className="bg-white border border-slate-200 text-slate-600 font-bold text-[10px] px-2 py-0.5 rounded-md hover:bg-slate-50 transition-colors">No</button>
                          </div>
                        ) : (
                          <div className="flex gap-1.5 justify-end opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setTaskModal(task)}
                              title="Modify Scope"
                              className="text-slate-400 hover:text-blue-600 transition-colors p-1.5 rounded-lg hover:bg-blue-50"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              onClick={() => setTaskDeletingId(task.id)}
                              title="Expunge Task"
                              className="text-slate-400 hover:text-rose-600 transition-colors p-1.5 rounded-lg hover:bg-rose-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-slate-400 bg-slate-50/20">
                      <div className="flex flex-col items-center justify-center space-y-2 max-w-sm mx-auto">
                        <div className="font-bold text-slate-500 text-sm">No Task Nodes Found</div>
                        <p className="text-xs text-slate-400 leading-normal">
                          {hasActiveFilters 
                            ? "The active query arrays yielded zero layout matches. Clear criteria indexes to restore default maps." 
                            : "This board workspace does not contain task rows yet."}
                        </p>
                        {hasActiveFilters && (
                          <button
                            onClick={handleClearAllFilters}
                            className="mt-1 text-blue-600 hover:text-blue-700 text-xs font-bold hover:underline"
                          >
                            Flush Active Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

                {/* Create In-line Entry Row Anchor */}
                {!showCreateForm && (
                  <tr className="border-t border-slate-100 bg-slate-50/20">
                    <td colSpan={6} className="p-0">
                      <button
                        className="w-full text-left px-6 py-4 text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2 transition-all group"
                        onClick={() => setShowCreateForm(true)}
                      >
                        <div className="w-5 h-5 rounded-md border border-slate-200 flex items-center justify-center bg-white group-hover:border-slate-300 transition-colors shadow-sm">
                          <Plus size={13} className="text-slate-400 group-hover:text-slate-600" />
                        </div>
                        Create New Workspace Task Block
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Append Inline Form Frameworks */}
      {showCreateForm && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm animate-fade-in">
          <TaskForm
            onAdd={async (taskData) => {
              await addTask(defaultColumnId, taskData);
              setShowCreateForm(false);
              loadData();
              toast.success("Task Created", "New execution block added to workspace arrays.");
            }}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {/* Task Control Overlay Modal */}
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