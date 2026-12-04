// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState, useCallback } from "react";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import Select from "react-select";
import {
  fetchEmployees,
  fetchDashboardLink,
  fetchDashboard,
  fetchEmployeesAttendance,
} from "@/shared/api";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import { useNavigate } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import EmployeeReport from "@/features/hrm/attendance/components/EmployeeReport";
import SalaryCalculator from "@/features/hrm/attendance/components/SalaryCalculator";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Attendance = () => {
  const [activeTab, setActiveTab] = useState("attendance");
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [dateFilter, setDateFilter] = useState({ type: "", date: "", start: "", end: "" });
  const [loading, setLoading] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company");
  const navigate = useNavigate();

  const calculateDuration = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "0.00";
    const inTime = new Date(checkIn).getTime();
    const outTime = new Date(checkOut).getTime();
    const durationMs = outTime - inTime;
    if (durationMs < 0) return "0.00";
    return (durationMs / (1000 * 60 * 60)).toFixed(2);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const empData = await fetchEmployees(token);
      setEmployees(empData);

      const links = await fetchDashboardLink(token);
      setQuickLinks(links);

      const dashboardInfo = await fetchDashboard(token);
      setDashboardData(dashboardInfo);

      const filters = { employeeId: selectedEmployee, month: selectedMonth, year: selectedYear };
      if (dateFilter.type === "date" && dateFilter.date) filters.specificDate = dateFilter.date;
      else if (dateFilter.type === "range" && dateFilter.start && dateFilter.end) {
        filters.startDate = dateFilter.start;
        filters.endDate = dateFilter.end;
      }

      const attData = await fetchEmployeesAttendance(token, filters);
      if (attData && attData.data) {
        const processedAttendance = attData.data.map((record) => ({
          ...record,
          totalHours: record.total_duration_hours || 0,
          check_in: record.first_check_in,
          check_out: record.last_check_out,
          timeLogs: record.time_logs || [],
        }));
        setAttendanceRecords(processedAttendance);
      } else {
        setAttendanceRecords([]);
        Swal.fire("Message", attData.message || "No records found.");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      Swal.fire("Error", "Failed to fetch attendance data.", "error");
      setAttendanceRecords([]);
    } finally {
      setLoading(false);
    }
  }, [token, selectedMonth, selectedYear, selectedEmployee, dateFilter, roleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getEmployeeById = (id) => employees.find((emp) => String(emp.id) === String(id));

  const formatTime = (datetime) =>
    datetime
      ? new Date(datetime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true })
      : "N/A";

  const handleExportExcel = () => {
    const formattedData = attendanceRecords.map((record, index) => ({
      "Sr No.": index + 1,
      Employee: record.user_name || "",
      Date: record.date || "",
      "Check-In": record.check_in ? new Date(record.check_in).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true }) : "",
      "Check-Out": record.check_out ? new Date(record.check_out).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true }) : "",
      "Hours Spent": record.totalHours || "0.00",
      "Total Sessions": record.timeLogs.length,
      Status: record.status || "",
    }));
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, "Attendance.xlsx");
  };

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i, 1).toLocaleString("en-US", { month: "long" }),
  }));

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);
  const yearOptions = years.map((year) => ({ label: year.toString(), value: year }));

  const employeeOptions = [
    { label: "All Employees", value: "all" },
    ...employees.map((emp) => ({ label: emp.username, value: emp.id })),
  ];

  // Shared react-select styles matching the slate/white theme
  const selectStyles = {
    control: (base) => ({
      ...base,
      backgroundColor: "#f8fafc",
      borderColor: "#e2e8f0",
      borderRadius: "0.75rem",
      fontSize: "12px",
      fontWeight: "600",
      color: "#1e293b",
      boxShadow: "none",
      minHeight: "36px",
      "&:hover": { borderColor: "#2dd4bf" },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "0.75rem",
      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.07)",
      fontSize: "12px",
    }),
    option: (base, { isFocused, isSelected }) => ({
      ...base,
      backgroundColor: isSelected ? "#0d9488" : isFocused ? "#f0fdfa" : "#ffffff",
      color: isSelected ? "#ffffff" : "#1e293b",
      fontWeight: "600",
      fontSize: "12px",
    }),
    singleValue: (base) => ({ ...base, color: "#1e293b", fontWeight: "600", fontSize: "12px" }),
    indicatorSeparator: () => ({ display: "none" }),
  };

  const getAttendanceChartData = () => {
    const statusCounts = attendanceRecords.reduce((acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {});
    return {
      labels: Object.keys(statusCounts),
      datasets: [{
        label: "Number of Days",
        data: Object.values(statusCounts),
        backgroundColor: ["rgba(13,148,136,0.2)", "rgba(239,68,68,0.2)", "rgba(234,179,8,0.2)", "rgba(99,102,241,0.2)"],
        borderColor: ["rgba(13,148,136,1)", "rgba(239,68,68,1)", "rgba(234,179,8,1)", "rgba(99,102,241,1)"],
        borderWidth: 2,
        borderRadius: 6,
      }],
    };
  };

  const getHoursSpentChartData = () => {
    const employeeHours = attendanceRecords.reduce((acc, record) => {
      if (record.user_name && record.totalHours)
        acc[record.user_name] = (acc[record.user_name] || 0) + parseFloat(record.totalHours);
      return acc;
    }, {});
    return {
      labels: Object.keys(employeeHours),
      datasets: [{
        label: "Total Hours Spent",
        data: Object.values(employeeHours),
        backgroundColor: "rgba(6,182,212,0.2)",
        borderColor: "rgba(6,182,212,1)",
        borderWidth: 2,
        borderRadius: 6,
      }],
    };
  };

  const chartOptions = {
    maintainAspectRatio: true,
    responsive: true,
    plugins: {
      legend: { labels: { color: "#64748b", font: { size: 11, weight: "600" } } },
    },
    scales: {
      y: { ticks: { color: "#94a3b8", font: { size: 11 } }, grid: { color: "rgba(226,232,240,0.8)" } },
      x: { ticks: { color: "#94a3b8", font: { size: 11 } }, grid: { color: "rgba(226,232,240,0.8)" } },
    },
  };

  const toggleRow = (id) => setExpandedRowId(expandedRowId === id ? null : id);

  const sortedRecords = [...attendanceRecords].sort((a, b) => new Date(a.date) - new Date(b.date));
  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = sortedRecords.slice(startIndex, endIndex);

  const getPageNumbers = () => {
    const pages: any[] = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  // ── Loading State ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
          Loading attendance records...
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
              ✦ Attendance Activities Board
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">

          {/* Top Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 mb-5 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Attendance <span className="text-blue-600">Task Track</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Monitor and manage employee attendance records
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <button
                onClick={handleExportExcel}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M12 10v6m0 0l-3-3m3 3l3-3M5 4h5.586a1 1 0 01.707.293l6.414 6.414A1 1 0 0118 11v7a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
                </svg>
                Export Excel
              </button>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 mb-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Filter Records</h3>
              <div className="flex-1 h-px bg-slate-100" />
              <button
                onClick={() => {
                  setSelectedMonth(new Date().getMonth() + 1);
                  setSelectedYear(new Date().getFullYear());
                  setSelectedEmployee("all");
                  setDateFilter({ type: "", date: "", start: "", end: "" });
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition px-2 py-1 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-200"
              >
                Clear Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Month</label>
                <Select
                  options={monthOptions}
                  value={monthOptions.find((o) => o.value === selectedMonth)}
                  onChange={(o) => setSelectedMonth(o.value)}
                  styles={selectStyles}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Year</label>
                <Select
                  options={yearOptions}
                  value={yearOptions.find((o) => o.value === selectedYear)}
                  onChange={(o) => setSelectedYear(o.value)}
                  styles={selectStyles}
                />
              </div>

              {(roleId === 1 || roleId === 2 || isCompany) && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Employee</label>
                  <Select
                    options={employeeOptions}
                    value={employeeOptions.find((o) => o.value === selectedEmployee)}
                    onChange={(o) => setSelectedEmployee(o.value)}
                    styles={selectStyles}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specific Date</label>
                <input
                  type="date"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all hover:border-blue-300"
                  value={dateFilter.type === "date" ? dateFilter.date : ""}
                  onChange={(e) => setDateFilter({ type: "date", date: e.target.value, start: "", end: "" })}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Date</label>
                <input
                  type="date"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all hover:border-blue-300"
                  value={dateFilter.type === "range" ? dateFilter.start : ""}
                  onChange={(e) => setDateFilter((prev) => ({ ...prev, type: "range", start: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">End Date</label>
                <input
                  type="date"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all hover:border-blue-300"
                  value={dateFilter.type === "range" ? dateFilter.end : ""}
                  onChange={(e) => setDateFilter((prev) => ({ ...prev, type: "range", end: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {attendanceRecords.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-4xl opacity-30">📅</span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No attendance records found</p>
              <p className="text-xs text-slate-400">Try adjusting the filters to see data.</p>
            </div>
          ) : (
            <>
              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4">
                    Attendance Status Distribution
                  </h3>
                  <Bar data={getAttendanceChartData()} options={chartOptions} />
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4">
                    Total Hours Spent by Employee
                  </h3>
                  <Bar data={getHoursSpentChartData()} options={chartOptions} />
                </div>
              </div>

              {/* Table Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm mb-4">
                {/* Table Top Bar */}
                <div className="px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-sm font-black text-slate-900 tracking-tight">
                      Employee <span className="text-blue-600">Attendance Records</span>
                    </h2>
                    <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                      {sortedRecords.length} total records
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rows</label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                      className="bg-slate-50 border border-slate-200 hover:border-blue-400 text-slate-600 font-semibold px-3 py-1.5 rounded-xl text-xs transition focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                    >
                      {[5, 10, 25, 50, 100].map((n) => (
                        <option key={n} value={n}>{n} per page</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {["Employee", "Date", "First Check-In", "Last Check-Out", "Hours Spent", "Sessions", "Status", "Details"].map((col) => (
                          <th key={col} className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentRecords.map((record) => {
                        const employee = getEmployeeById(record.employee_id);
                        return (
                          <React.Fragment key={`${record.attendance_id}-${record.date}`}>
                            <tr className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <img
                                    className="h-7 w-7 rounded-full object-cover border-2 border-slate-100"
                                    src={
                                      employee?.avatar ||
                                      `https://placehold.co/28x28/0d9488/ffffff?text=${record.user_name?.substring(0, 2)}`
                                    }
                                    alt={record.user_name}
                                  />
                                  <span className="text-xs font-bold text-slate-800 whitespace-nowrap">{record.user_name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{record.date}</td>
                              <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatTime(record.check_in)}</td>
                              <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatTime(record.check_out)}</td>
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                                  {record.totalHours} hrs
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200/60">
                                  {record.timeLogs?.length || 0}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    record.status === "Present"
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                                      : record.status === "Absent"
                                      ? "bg-red-50 text-red-600 border-red-200/60"
                                      : "bg-slate-50 text-slate-500 border-slate-200/60"
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    record.status === "Present" ? "bg-emerald-500" :
                                    record.status === "Absent" ? "bg-red-500" : "bg-slate-400"
                                  }`} />
                                  {record.status}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                {record.timeLogs?.length > 0 && (
                                  <button
                                    onClick={() => toggleRow(record.attendance_id)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
                                    title="Toggle sessions"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                      {expandedRowId === record.attendance_id
                                        ? <path d="M5 15l7-7 7 7" />
                                        : <path d="M19 9l-7 7-7-7" />}
                                    </svg>
                                  </button>
                                )}
                              </td>
                            </tr>

                            {/* Expanded Sessions Row */}
                            {expandedRowId === record.attendance_id && (
                              <tr>
                                <td colSpan={8} className="px-4 py-0">
                                  <div className="my-2 bg-slate-50 border border-slate-200/80 rounded-xl overflow-hidden">
                                    <div className="px-4 py-2.5 border-b border-slate-100">
                                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Individual Check-In / Check-Out Sessions</p>
                                    </div>
                                    <div className="overflow-x-auto">
                                      <table className="min-w-full text-xs">
                                        <thead>
                                          <tr className="border-b border-slate-100">
                                            {["Session #", "Check-In", "Check-Out", "Duration"].map((h) => (
                                              <th key={h} className="px-4 py-2 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                {h}
                                              </th>
                                            ))}
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {record.timeLogs.map((log, index) => (
                                            <tr key={index} className="border-b border-slate-50 hover:bg-white transition-colors">
                                              <td className="px-4 py-2">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                                                  {index + 1}
                                                </span>
                                              </td>
                                              <td className="px-4 py-2 text-xs text-slate-600 font-medium">{formatTime(log.check_in)}</td>
                                              <td className="px-4 py-2 text-xs">
                                                {log.check_out ? (
                                                  <span className="text-slate-600 font-medium">{formatTime(log.check_out)}</span>
                                                ) : (
                                                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    Ongoing
                                                  </span>
                                                )}
                                              </td>
                                              <td className="px-4 py-2">
                                                {log.check_in && log.check_out ? (
                                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200/60">
                                                    {calculateDuration(log.check_in, log.check_out)} hrs
                                                  </span>
                                                ) : (
                                                  <span className="text-slate-400 text-[10px] font-semibold">N/A</span>
                                                )}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {sortedRecords.length > 0 && (
                <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
                  <span className="text-xs font-medium text-slate-400">
                    Showing{" "}
                    <span className="text-slate-700 font-bold">{startIndex + 1}</span>–
                    <span className="text-slate-700 font-bold">{Math.min(endIndex, sortedRecords.length)}</span> of{" "}
                    <span className="text-slate-700 font-bold">{sortedRecords.length}</span> entries
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
                    >
                      Previous
                    </button>
                    {getPageNumbers().map((page, index) =>
                      page === "..." ? (
                        <span key={`ellipsis-${index}`} className="px-2 py-1.5 text-xs text-slate-400 font-semibold">...</span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                            currentPage === page
                              ? "bg-gradient-to-r from-blue-600 to-cyan-600 border-transparent text-white shadow-sm"
                              : "bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Attendance;