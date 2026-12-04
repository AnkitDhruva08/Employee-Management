// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import Pagination from "@/shared/components/data/Pagination";
import {
  fetchDashboard,
  fetchDashboardLink,
  fetchEmployees,
  fetchProjects,
  fetchTaskStatuses,
  fetchAllTasksWithFilters,
  fetchTaskById,
  generateTaskCards,
  loadTaskTags,
} from "@/shared/api";

const TaskDashboard = () => {
  const { id: taskId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company");

  // ==================== FILTER STATES ====================
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedWorkType, setSelectedWorkType] = useState("All");
  const [selectedLabel, setSelectedLabel] = useState("All");
  const [filterEmployeeId, setFilterEmployeeId] = useState("");
  const [filterTagId, setFilterTagId] = useState("");
  const [filterProjectId, setFilterProjectId] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [filterMonth, setFilterMonth] = useState("");

  // ==================== DATA STATES ====================
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [taskTags, setTaskTags] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [availableFilters, setAvailableFilters] = useState({
    assignees: ["All"],
    priorities: ["All", "High", "Medium", "Low"],
    statuses: ["All"],
    workTypes: ["All", "Bug", "Feature", "Improvement"],
    labels: ["All", "Frontend", "Backend", "DevOps", "Research"],
  });
  const [currentPage, setCurrentPage] = useState(1);

  // ==================== SORTING ====================
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // ==================== PAGINATION ====================
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // ==================== LOADING STATE ====================
  const [loading, setLoading] = useState(false);

  // ==================== EFFECTS ====================
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchAllData();
  }, [
    token,
    navigate,
    filterTagId,
    filterEmployeeId,
    filterProjectId,
    filterStartDate,
    filterEndDate,
    filterMonth,
    searchQuery,
    selectedAssignee,
    selectedPriority,
    selectedStatus,
    selectedWorkType,
    selectedLabel,
    page,
    pageSize,
  ]);

  // ==================== FETCH DATA FUNCTION ====================
  const fetchAllData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const filters = {
        search: searchQuery.trim() || undefined,
        priority: selectedPriority !== "All" ? selectedPriority.toLowerCase() : undefined,
        status: selectedStatus !== "All" ? selectedStatus : undefined,
        assignee: selectedAssignee !== "All" ? selectedAssignee : undefined,
        work_type: selectedWorkType !== "All" ? selectedWorkType : undefined,
        label: selectedLabel !== "All" ? selectedLabel : undefined,
        employee_id: filterEmployeeId || undefined,
        column_id: filterTagId || undefined,
        project_id: filterProjectId || undefined,
        start_date: filterStartDate || undefined,
        end_date: filterEndDate || undefined,
        month: filterMonth || undefined,
        page: page,
        page_size: pageSize,
      };

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== undefined && v !== "" && v !== null)
      );

      const [dashboard, links, empData, projectData, statuses, tagList] = await Promise.all([
        fetchDashboard(token),
        fetchDashboardLink(token),
        fetchEmployees(token),
        fetchProjects(token),
        fetchTaskStatuses(token),
        loadTaskTags(token),
      ]);

      setDashboardData(dashboard);
      setQuickLinks(links);
      setEmployees(empData);
      setProjects(projectData.results || []);
      setTaskTags(statuses);

      let taskData;
      let totalTasks = 0;

      if (!taskId) {
        const res = await fetchAllTasksWithFilters(token, cleanFilters);
        taskData = res.results || [];
        totalTasks = res.count || taskData.length;
        setTotalCount(totalTasks);
        setTotalPages(Math.ceil(totalTasks / pageSize));
      } else {
        const taskRes = await fetchTaskById(token, taskId);
        taskData = Array.isArray(taskRes) ? taskRes : [taskRes];
        setTotalCount(taskData.length);
        setTotalPages(1);
      }

      const taskCards = await generateTaskCards(taskData, tagList, filterEmployeeId);
      setTasks(taskCards);

      const sortedColumns = columns.slice().sort((a, b) => (a.position || 0) - (b.position || 0));
      setColumns(sortedColumns);

      const uniqueAssigneesMap = new Map();
      taskCards.forEach((task) => {
        if (task.assignees) {
          task.assignees.forEach((assignee) => {
            if (assignee.id && assignee.username && !uniqueAssigneesMap.has(assignee.id)) {
              uniqueAssigneesMap.set(assignee.id, { id: assignee.id, name: assignee.username });
            }
          });
        }
      });

      setAvailableFilters((prev) => ({
        ...prev,
        statuses: [
          { id: "all", name: "All" },
          ...sortedColumns.map((col) => ({ id: col.id, name: col.column_name })),
        ],
        assignees: [
          { id: "all", name: "All" },
          { id: "unassigned", name: "Unassigned" },
          ...Array.from(uniqueAssigneesMap.values()),
        ],
      }));
    } catch (err) {
      console.error("❌ Error fetching dashboard data:", err);
      setTasks([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  // ==================== SORT & FILTER MEMO ====================
  const sortedAndFilteredTasks = useMemo(() => {
    let filtered = [...tasks];
    if (searchQuery) {
      filtered = filtered.filter(
        (task) =>
          task.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.employee?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        if (sortConfig.key === "date") {
          aValue = new Date(aValue || 0);
          bValue = new Date(bValue || 0);
        }
        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return filtered;
  }, [tasks, searchQuery, sortConfig]);

  // ==================== HANDLER FUNCTIONS ====================
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  const clearFilters = () => {
    setFilterTagId("");
    setFilterEmployeeId("");
    setFilterProjectId("");
    setFilterStartDate("");
    setFilterEndDate("");
    setFilterMonth("");
    setSearchQuery("");
    setSelectedAssignee("All");
    setSelectedPriority("All");
    setSelectedStatus("All");
    setSelectedWorkType("All");
    setSelectedLabel("All");
    setPage(1);
  };

  const handlePageChange = (newPage) => setPage(newPage);

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPage(1);
  };

  const monthOptions = useMemo(() => [
    { value: "", label: "All Months" },
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ], []);

  // ── Shared select/input class ──
  const inputCls =
    "rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all hover:border-blue-300 w-full";

  // ── Loading State ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
          Loading task records...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ Employee Activities Board
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">

          {/* Top Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 mb-5 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Employee <span className="text-blue-600">Task Track</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Monitor and manage all employee task records
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              {/* Search */}
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search title, employee..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all hover:border-blue-300 w-64"
                />
              </div>
              {/* Rows per page */}
              <div className="flex items-center gap-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Rows</label>
                <select
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  className="bg-slate-50 border border-slate-200 hover:border-blue-400 text-slate-600 font-semibold px-3 py-1.5 rounded-xl text-xs transition focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>{n} per page</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 mb-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Task Filters</h3>
              <div className="flex-1 h-px bg-slate-100" />
              <button
                onClick={clearFilters}
                className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition px-2 py-1 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-200"
              >
                Clear Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stage / Tag</label>
                <select
                  className={inputCls}
                  value={filterTagId}
                  onChange={(e) => { setFilterTagId(e.target.value); setPage(1); }}
                >
                  <option value="">All Stages</option>
                  {taskTags.map(({ id, column_name }: any) => (
                    <option key={id} value={id}>{column_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project</label>
                <select
                  className={inputCls}
                  value={filterProjectId}
                  onChange={(e) => { setFilterProjectId(e.target.value); setPage(1); }}
                >
                  <option value="">All Projects</option>
                  {projects.map(({ id, project_name }: any) => (
                    <option key={id} value={id}>{project_name}</option>
                  ))}
                </select>
              </div>

              {(roleId === 1 || roleId === 2 || isCompany) && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Employee</label>
                  <select
                    className={inputCls}
                    value={filterEmployeeId}
                    onChange={(e) => { setFilterEmployeeId(e.target.value); setPage(1); }}
                  >
                    <option value="">All Employees</option>
                    {employees.map(({ id, username }: any) => (
                      <option key={id} value={id}>{username}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Date</label>
                <input
                  type="date"
                  className={inputCls}
                  value={filterStartDate}
                  onChange={(e) => { setFilterStartDate(e.target.value); setPage(1); }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">End Date</label>
                <input
                  type="date"
                  className={inputCls}
                  value={filterEndDate}
                  onChange={(e) => { setFilterEndDate(e.target.value); setPage(1); }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Month</label>
                <select
                  className={inputCls}
                  value={filterMonth}
                  onChange={(e) => { setFilterMonth(e.target.value); setPage(1); }}
                >
                  {monthOptions.map((month) => (
                    <option key={month.value} value={month.value}>{month.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table Card */}
          {sortedAndFilteredTasks.length > 0 ? (
            <>
              <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm mb-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {[
                          { label: "Employee", key: "employee" },
                          { label: "Task Title", key: "title" },
                          { label: "Description", key: null },
                          { label: "Date", key: "date" },
                          { label: "Status", key: null },
                        ].map((col) => (
                          <th
                            key={col.label}
                            onClick={() => col.key && handleSort(col.key)}
                            className={`px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap ${col.key ? "cursor-pointer hover:text-blue-600 transition-colors select-none" : ""}`}
                          >
                            <span className="flex items-center gap-1">
                              {col.label}
                              {col.key && sortConfig.key === col.key && (
                                <span className="text-blue-500 font-black">
                                  {sortConfig.direction === "asc" ? "↑" : "↓"}
                                </span>
                              )}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedAndFilteredTasks.map((task, index) => (
                        <tr
                          key={task.taskId || index}
                          className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={task.avatar || "https://i.pravatar.cc/150?img=1"}
                                alt={task.employee || "Employee"}
                                className="h-7 w-7 rounded-full object-cover border-2 border-slate-100"
                              />
                              <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                                {task.employee || "Unknown"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-semibold text-slate-700 max-w-xs block">
                              {task.title || "Untitled Task"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs text-slate-500 max-w-md line-clamp-2 block">
                              {task.description || "No description"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                            {task.date || "No Date"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {Array.isArray(task.tags) && task.tags.length > 0 ? (
                                task.tags.map((tag, tagIndex) => (
                                  <span
                                    key={`${task.uniqueKey}-tag-${tagIndex}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                    {tag}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[10px] font-semibold text-slate-400 italic">No tags</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
                <span className="text-xs font-medium text-slate-400">
                  Page <span className="text-slate-700 font-bold">{page}</span> of{" "}
                  <span className="text-slate-700 font-bold">{totalPages}</span> —{" "}
                  <span className="text-slate-700 font-bold">{totalCount}</span> total entries
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) =>
                      item === "..." ? (
                        <span key={`e-${idx}`} className="px-2 py-1.5 text-xs text-slate-400 font-semibold">...</span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => handlePageChange(item)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                            page === item
                              ? "bg-gradient-to-r from-blue-600 to-cyan-600 border-transparent text-white shadow-sm"
                              : "bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600"
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-4xl opacity-30">📋</span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No tasks found</p>
              <p className="text-xs text-slate-400">Try adjusting the filters or search query.</p>
              <button
                onClick={clearFilters}
                className="mt-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TaskDashboard;