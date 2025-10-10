import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import CompanyLogo from "../components/CompanyLogo";
import Pagination from "../components/Pagination";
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
} from "../utils/api";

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
  const [tasks, setTasks] = useState([]);
  const [columns, setColumns] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [taskTags, setTaskTags] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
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
      // 1️⃣ Build filter object for API
      const filters = {
        search: searchQuery.trim() || undefined,
        priority:
          selectedPriority !== "All"
            ? selectedPriority.toLowerCase()
            : undefined,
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

      // Remove undefined values
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(
          ([_, v]) => v !== undefined && v !== "" && v !== null
        )
      );

      console.log("🔍 Fetching with filters:", cleanFilters);

      // 2️⃣ Fetch all required data in parallel
      const [dashboard, links, empData, projectData, statuses, tagList] =
        await Promise.all([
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

      // 3️⃣ Fetch tasks with filters
      let taskData;
      let totalTasks = 0;

      if (!taskId) {
        const res = await fetchAllTasksWithFilters(token, cleanFilters);
        console.log("res of fetchAllTasksWithFilters ==>>", res);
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

      // 4️⃣ Generate task cards
      const taskCards = await generateTaskCards(
        taskData,
        tagList,
        filterEmployeeId
      );
      setTasks(taskCards);

      // 5️⃣ Setup columns and available filters
      const sortedColumns = columns
        .slice()
        .sort((a, b) => (a.position || 0) - (b.position || 0));

      setColumns(sortedColumns);

      const uniqueAssigneesMap = new Map();
      taskCards.forEach((task) => {
        if (task.assignees) {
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

      setAvailableFilters((prev) => ({
        ...prev,
        statuses: [
          { id: "all", name: "All" },
          ...sortedColumns.map((col) => ({
            id: col.id,
            name: col.column_name,
          })),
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
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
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

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPage(1); // Reset to first page when page size changes
  };

  const monthOptions = useMemo(() => {
    const months = [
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
    ];
    return months;
  }, []);

  // ==================== RENDER ====================
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col shadow-lg">
        {dashboardData && (
          <CompanyLogo
            companyName={dashboardData.company}
            logoPath={dashboardData.company_logo}
          />
        )}
        <div className="flex justify-center mt-8">
          <Sidebar quickLinks={quickLinks} />
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
                ✦ Employee Activities Board ✦
              </span>
            </div>
          }
        />

        <div className="flex-1 overflow-y-auto  text-gray-700 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl mb-6 border border-gray-100">
            {/* Filter Section */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b bg-[#2b4d76] p-4 rounded-xl">
              <div className="p-2 bg-[#2b4d76] rounded-xl">
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white/90">Task Filters</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <div className="flex flex-col group">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                  Stage/Tag
                </label>
                <select
                  className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-indigo-300 bg-white"
                  value={filterTagId}
                  onChange={(e) => {
                    setFilterTagId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Stages/Tags</option>
                  {taskTags.map(({ id, column_name }) => (
                    <option key={id} value={id}>
                      {column_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col group">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Project
                </label>
                <select
                  className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-purple-300 bg-white"
                  value={filterProjectId}
                  onChange={(e) => {
                    setFilterProjectId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Projects</option>
                  {projects.map(({ id, project_name }) => (
                    <option key={id} value={id}>
                      {project_name}
                    </option>
                  ))}
                </select>
              </div>

              {(roleId === 1 || roleId === 2 || isCompany) && (
                <div className="flex flex-col group">
                  <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Employee
                  </label>
                  <select
                    className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-blue-300 bg-white"
                    value={filterEmployeeId}
                    onChange={(e) => {
                      setFilterEmployeeId(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Employees</option>
                    {employees.map(({ id, username }) => (
                      <option key={id} value={id}>
                        {username}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col group">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Start Date
                </label>
                <input
                  type="date"
                  className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-green-300 bg-white"
                  value={filterStartDate}
                  onChange={(e) => {
                    setFilterStartDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="flex flex-col group">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  End Date
                </label>
                <input
                  type="date"
                  className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-orange-300 bg-white"
                  value={filterEndDate}
                  onChange={(e) => {
                    setFilterEndDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="flex flex-col group">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                  Month
                </label>
                <select
                  className="p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 shadow-sm hover:border-pink-300 bg-white"
                  value={filterMonth}
                  onChange={(e) => {
                    setFilterMonth(e.target.value);
                    setPage(1);
                  }}
                >
                  {monthOptions.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={clearFilters}
                className="px-8 py-3 bg-red-700 text-white/90 font-bold rounded-xl shadow-lg hover:shadow-xl hover:from-red-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-red-300 transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Clear All Filters
              </button>
            </div>
          </div>
          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <span className="ml-3 text-gray-600">Loading tasks...</span>
            </div>
          )}

          {/* Task Table */}
          {!loading && (
            <div className="overflow-x-auto p-4 bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-xl border border-indigo-100">
              <div className="mx-4 bg-[#2b4d76] text-white px-6 py-5 flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 rounded-xl mt-6 shadow-lg">
                {/* Title Section */}
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  📋 Employee Task Track
                </h2>

                {/* Right Section */}
                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-start sm:items-center">
                  {/* Search Input */}
                  <div className="relative flex-1 sm:w-72">
                    <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                      🔍
                    </span>
                    <input
                      type="text"
                      placeholder="Search by title, employee, or description..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      className="w-full px-4 py-2.5 pl-10 rounded-lg bg-white text-gray-800 
                   focus:outline-none focus:ring-2 focus:ring-[#ffffffcc] 
                   border border-transparent shadow-md transition-all placeholder-gray-500"
                    />
                  </div>

                  {/* Page Size Selector */}
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="pageSize"
                      className="text-sm text-white/80 font-medium"
                    >
                      Show:
                    </label>
                    <select
                      id="pageSize"
                      value={pageSize}
                      onChange={(e) =>
                        handlePageSizeChange(Number(e.target.value))
                      }
                      className="p-2 rounded-lg bg-white text-[#2b4d76] font-semibold 
                   border border-transparent focus:outline-none focus:ring-2 focus:ring-[#ffffffcc] 
                   cursor-pointer shadow-md"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>
                </div>
              </div>

              {sortedAndFilteredTasks.length > 0 ? (
                <>
                  <div className="overflow-x-auto p-4">
                    <table className="min-w-full text-sm border-t shadow-md rounded overflow-hidden">
                      <thead className="bg-gradient-to-r from-gray-50 to-indigo-50 border-b-2 border-indigo-200">
                        <tr>
                          <th
                            className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-indigo-100 transition-colors"
                            onClick={() => handleSort("employee")}
                          >
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                              </svg>
                              Employee
                              {sortConfig.key === "employee" && (
                                <span className="text-indigo-600">
                                  {sortConfig.direction === "asc" ? "↑" : "↓"}
                                </span>
                              )}
                            </div>
                          </th>
                          <th
                            className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-indigo-100 transition-colors"
                            onClick={() => handleSort("title")}
                          >
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                              </svg>
                              Task Title
                              {sortConfig.key === "title" && (
                                <span className="text-indigo-600">
                                  {sortConfig.direction === "asc" ? "↑" : "↓"}
                                </span>
                              )}
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                              </svg>
                              Description
                            </div>
                          </th>
                          <th
                            className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-indigo-100 transition-colors"
                            onClick={() => handleSort("date")}
                          >
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                              </svg>
                              Date
                              {sortConfig.key === "date" && (
                                <span className="text-indigo-600">
                                  {sortConfig.direction === "asc" ? "↑" : "↓"}
                                </span>
                              )}
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z" />
                              </svg>
                              Status
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {sortedAndFilteredTasks.map((task, index) => (
                          <tr
                            key={task.taskId || index}
                            className={`hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-200 ${
                              index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                            }`}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <img
                                  src={
                                    task.avatar ||
                                    "https://i.pravatar.cc/150?img=1"
                                  }
                                  alt={task.employee || "Employee"}
                                  className="w-10 h-10 rounded-full border-2 border-indigo-200 ring-2 ring-indigo-100"
                                />
                                <div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {task.employee || "Unknown"}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900 max-w-xs">
                                {task.title || "Untitled Task"}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600 max-w-md line-clamp-2">
                                {task.description || "No description"}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <svg
                                  className="w-4 h-4 text-indigo-500"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                                </svg>
                                <span className="font-medium">
                                  {task.date || "No Date"}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-2">
                                {Array.isArray(task.tags) &&
                                task.tags.length > 0 ? (
                                  task.tags.map((tag, tagIndex) => (
                                    <span
                                      key={`${task.uniqueKey}-tag-${tagIndex}`}
                                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 shadow-sm"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-60"></span>
                                      {tag}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-gray-400 italic">
                                    No tags
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Simple Pagination */}
                  <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-white mx-4 rounded-b-xl shadow-md text-sm gap-2">
                    <span className="text-gray-700">
                      Showing {page} out of {totalPages} entries
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handlePageChange(page - 1)}
                        className="px-3 py-1 rounded bg-white border hover:bg-gray-100"
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <button
                          key={i + 1}
                          onClick={() => setCurrentPage(i + 1)}
                          className={`px-3 py-1 rounded border ${
                            currentPage === i + 1
                              ? "bg-blue-500 text-white"
                              : "bg-white hover:bg-gray-100"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      <button
                        onClick={() =>
                          setCurrentPage((p) => Math.min(p + 1, totalPages))
                        }
                        className="px-3 py-1 rounded bg-white border hover:bg-gray-100"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <svg
                        className="w-10 h-10 text-indigo-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      No Tasks Found
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {loading
                        ? "Loading tasks..."
                        : "No tasks match your current filters or search query. Try adjusting your settings."}
                    </p>
                    <button
                      onClick={clearFilters}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TaskDashboard;
