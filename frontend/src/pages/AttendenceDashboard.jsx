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
} from "../utils/api";
import CompanyLogo from "../components/CompanyLogo";
import { useNavigate } from "react-router-dom";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import EmployeeReport from "../components/attendance/EmployeeReport";
import SalaryCalculator from "../components/attendance/SalaryCalculator";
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Attendance = () => {
  const [activeTab, setActiveTab] = useState("attendance");
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [dateFilter, setDateFilter] = useState({
    type: "",
    date: "",
    start: "",
    end: "",
  });
  const [loading, setLoading] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState(null);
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

    const hours = durationMs / (1000 * 60 * 60);
    return hours.toFixed(2);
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

      const filters = {
        employeeId: selectedEmployee,
        month: selectedMonth,
        year: selectedYear,
      };

      if (dateFilter.type === "date" && dateFilter.date) {
        filters.specificDate = dateFilter.date;
      } else if (
        dateFilter.type === "range" &&
        dateFilter.start &&
        dateFilter.end
      ) {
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
  }, [
    token,
    selectedMonth,
    selectedYear,
    selectedEmployee,
    dateFilter,
    roleId,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getEmployeeById = (id) => {
    return employees.find((emp) => String(emp.id) === String(id));
  };

  const formatTime = (datetime) => {
    return datetime
      ? new Date(datetime).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      : "N/A";
  };

  const handleExportExcel = () => {
    const formattedData = attendanceRecords.map((record, index) => ({
      "Sr No.": index + 1,
      Employee: record.user_name || "",
      Date: record.date || "",
      "Check-In": record.check_in
        ? new Date(record.check_in).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : "",
      "Check-Out": record.check_out
        ? new Date(record.check_out).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : "",
      "Hours Spent": record.totalHours || "0.00",
      "Total Sessions": record.timeLogs.length,
      Status: record.status || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "Attendance.xlsx");
  };

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i, 1).toLocaleString("en-US", { month: "long" }),
  }));

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - 2 + i
  );
  const yearOptions = years.map((year) => ({
    label: year.toString(),
    value: year,
  }));

  const employeeOptions = [
    { label: "All Employees", value: "all" },
    ...employees.map((emp) => ({
      label: emp.username,
      value: emp.id,
    })),
  ];

  const getAttendanceChartData = () => {
    const statusCounts = attendanceRecords.reduce((acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {});

    return {
      labels: Object.keys(statusCounts),
      datasets: [
        {
          label: "Number of Days",
          data: Object.values(statusCounts),
          backgroundColor: [
            "rgba(75, 192, 192, 0.6)",
            "rgba(255, 99, 132, 0.6)",
            "rgba(255, 206, 86, 0.6)",
            "rgba(153, 102, 255, 0.6)",
          ],
          borderColor: [
            "rgba(75, 192, 192, 1)",
            "rgba(255, 99, 132, 1)",
            "rgba(255, 206, 86, 1)",
            "rgba(153, 102, 255, 1)",
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const getHoursSpentChartData = () => {
    const employeeHours = attendanceRecords.reduce((acc, record) => {
      if (record.user_name && record.totalHours) {
        acc[record.user_name] =
          (acc[record.user_name] || 0) + parseFloat(record.totalHours);
      }
      return acc;
    }, {});

    return {
      labels: Object.keys(employeeHours),
      datasets: [
        {
          label: "Total Hours Spent",
          data: Object.values(employeeHours),
          backgroundColor: "rgba(54, 162, 235, 0.6)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
      ],
    };
  };

  const toggleRow = (id) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  // Pagination logic
  const sortedRecords = [...attendanceRecords].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );
  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = sortedRecords.slice(startIndex, endIndex);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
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

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
                ✦ Attendance Activities Board ✦
              </span>
            </div>
          }
        />

        <div className="flex flex-col h-screen text-blue-500 p-4">
          {/* <header className="bg-[#2b4d76] p-4 rounded-lg shadow-xl mb-4 flex justify-between items-center text-blue-500 border-gray-200">
            <nav className="flex space-x-4">
              <button
                className={`py-2 px-4 rounded-md font-medium transition-colors duration-200
                  ${
                    activeTab === "attendance"
                      ? "text-white shadow-lg"
                      : "text-blue-600 hover:bg-gray-200 hover:text-black"
                  }`}
                onClick={() => setActiveTab("attendance")}
              >
                Attendance
              </button>
              <button
                className={`py-2 px-4 rounded-md font-medium transition-colors duration-200
                  ${
                    activeTab === "salary"
                      ? "text-white  shadow-lg"
                      : "text-blue-600 hover:bg-gray-200 hover:text-black"
                  }`}
                onClick={() => setActiveTab("salary")}
              >
                Salary Calculation
              </button>
              <button
                className={`py-2 px-4 rounded-md font-medium transition-colors duration-200
                  ${
                    activeTab === "report"
                      ? "text-white shadow-lg"
                      : "text-blue-600 hover:bg-gray-200 hover:text-black"
                  }`}
                onClick={() => setActiveTab("report")}
              >
                Employee Reports
              </button>
            </nav>
          </header> */}

          <div className="bg-white p-6 rounded-2xl shadow-xl mb-8 border border-gray-100">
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
              <h2 className="text-2xl font-bold text-white/90">
                Filter Attendance
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Select Month
                </label>
                <Select
                  options={monthOptions}
                  value={monthOptions.find(
                    (option) => option.value === selectedMonth
                  )}
                  onChange={(option) => setSelectedMonth(option.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Select Year
                </label>
                <Select
                  options={yearOptions}
                  value={yearOptions.find(
                    (option) => option.value === selectedYear
                  )}
                  onChange={(option) => setSelectedYear(option.value)}
                />
              </div>

              {(roleId === 1 || roleId === 2 || isCompany) && (
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Select Employee
                  </label>
                  <Select
                    options={employeeOptions}
                    value={employeeOptions.find(
                      (option) => option.value === selectedEmployee
                    )}
                    onChange={(option) => setSelectedEmployee(option.value)}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Specific Date
                </label>
                <input
                  type="date"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={dateFilter.type === "date" ? dateFilter.date : ""}
                  onChange={(e) =>
                    setDateFilter({
                      type: "date",
                      date: e.target.value,
                      start: "",
                      end: "",
                    })
                  }
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Start Date (Range)
                </label>
                <input
                  type="date"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={dateFilter.type === "range" ? dateFilter.start : ""}
                  onChange={(e) =>
                    setDateFilter((prev) => ({
                      ...prev,
                      type: "range",
                      start: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  End Date (Range)
                </label>
                <input
                  type="date"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={dateFilter.type === "range" ? dateFilter.end : ""}
                  onChange={(e) =>
                    setDateFilter((prev) => ({
                      ...prev,
                      type: "range",
                      end: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSelectedMonth(new Date().getMonth() + 1);
                    setSelectedYear(new Date().getFullYear());
                    setSelectedEmployee("all");
                    setDateFilter({ type: "", date: "", start: "", end: "" });
                  }}
                  className="w-full bg-red-600 hover:bg-red-500 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          <main className="flex-1 overflow-auto">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200 mb-8">
              {activeTab === "attendance" && (
                <div className="bg-white rounded-xl shadow-lg">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 py-16">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                      <p className="mt-4 text-lg">Loading attendance data...</p>
                    </div>
                  ) : attendanceRecords.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 py-16">
                      <span className="text-6xl mb-4">📅</span>
                      <p className="text-lg font-medium">
                        No attendance records found.
                      </p>
                      <p className="text-sm">
                        Try adjusting the filters to see data.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Charts Section */}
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
              <h2 className="text-2xl font-bold text-white/90"> Attendance Analysis</h2>
            </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 mb-4">
                        
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl shadow-sm border border-blue-100">
                          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                              <svg
                                className="w-5 h-5 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                              </svg>
                            </div>
                            Attendance Status Distribution
                          </h3>
                          <Bar
                            data={getAttendanceChartData()}
                            options={{
                              maintainAspectRatio: true,
                              responsive: true,
                            }}
                          />
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-5 rounded-xl shadow-sm border border-purple-100">
                          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                              <svg
                                className="w-5 h-5 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            Total Hours Spent by Employee
                          </h3>
                          <Bar
                            data={getHoursSpentChartData()}
                            options={{
                              maintainAspectRatio: true,
                              responsive: true,
                            }}
                          />
                        </div>
                      </div>

                      {/* Table Header with Actions */}
                      <div className="bg-[#2b4d76] text-white px-6 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 rounded-t-xl mx-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                            <svg
                              className="w-6 h-6"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                            </svg>
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold">
                              Employee Attendance Table
                            </h2>
                            <p className="text-blue-100 text-sm mt-0.5">
                              {sortedRecords.length} total records
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={handleExportExcel}
                            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 10v6m0 0l-3-3m3 3l3-3M5 4h5.586a1 1 0 01.707.293l6.414 6.414A1 1 0 0118 11v7a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
                            </svg>
                            <span className="hidden sm:inline">
                              Export Excel
                            </span>
                          </button>

                          <select
                            value={itemsPerPage}
                            onChange={(e) => {
                              setItemsPerPage(Number(e.target.value));
                              setCurrentPage(1);
                            }}
                            className="bg-white/10 hover:bg-white/20 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 border border-white/20 backdrop-blur-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/30"
                          >
                            <option
                              value={5}
                              className="bg-[#2b4d76] text-white"
                            >
                              5 per page
                            </option>
                            <option
                              value={10}
                              className="bg-[#2b4d76] text-white"
                            >
                              10 per page
                            </option>
                            <option
                              value={25}
                              className="bg-[#2b4d76] text-white"
                            >
                              25 per page
                            </option>
                            <option
                              value={50}
                              className="bg-[#2b4d76] text-white"
                            >
                              50 per page
                            </option>
                            <option
                              value={100}
                              className="bg-[#2b4d76] text-white"
                            >
                              100 per page
                            </option>
                          </select>
                        </div>
                      </div>

                      {/* Table */}
                      <div className="overflow-x-auto p-4">
                        <table className="min-w-full text-sm border-t shadow-md rounded overflow-hidden">
                          <thead className="bg-gradient-to-r from-gray-50 to-indigo-50 border-b-2 border-indigo-200">
                            <tr>
                              {[
                                { label: "Employee", icon: "👤" },
                                { label: "Date", icon: "📅" },
                                { label: "First Check-In", icon: "🕐" },
                                { label: "Last Check-Out", icon: "🕐" },
                                { label: "Hours Spent", icon: "⏱️" },
                                { label: "Sessions", icon: "🔄" },
                                { label: "Status", icon: "✓" },
                                { label: "Details", icon: "📋" },
                              ].map((head, i) => (
                                <th
                                  key={i}
                                  className="px-6 py-4 text-left font-semibold text-gray-700 text-xs uppercase tracking-wider"
                                >
                                  <span className="flex items-center gap-2">
                                    <span>{head.icon}</span>
                                    {head.label}
                                  </span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 bg-white">
                            {currentRecords.map((record) => {
                              const employee = getEmployeeById(
                                record.employee_id
                              );
                              return (
                                <React.Fragment
                                  key={`${record.attendance_id}-${record.date}`}
                                >
                                  <tr className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-150">
                                    <td className="px-6 py-4">
                                      <div className="flex items-center">
                                        <img
                                          className="h-10 w-10 rounded-full object-cover mr-3 ring-2 ring-blue-100"
                                          src={
                                            employee?.avatar ||
                                            `https://placehold.co/40x40/6366F1/FFFFFF?text=${record.user_name?.substring(
                                              0,
                                              2
                                            )}`
                                          }
                                          alt={record.user_name}
                                        />
                                        <span className="font-medium text-gray-800">
                                          {record.user_name}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                      {record.date}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                      {formatTime(record.check_in)}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                      {formatTime(record.check_out)}
                                    </td>
                                    <td className="px-6 py-4">
                                      <span className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm">
                                        {record.totalHours} hrs
                                      </span>
                                    </td>
                                    <td className="px-6 py-4">
                                      <span className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-xs font-semibold">
                                        {record.timeLogs?.length || 0}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4">
                                      <span
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
                                          record.status === "Present"
                                            ? "bg-emerald-100 text-emerald-800"
                                            : record.status === "Absent"
                                            ? "bg-red-100 text-red-800"
                                            : "bg-gray-100 text-gray-800"
                                        }`}
                                      >
                                        {record.status}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                      {record.timeLogs?.length > 0 && (
                                        <button
                                          onClick={() =>
                                            toggleRow(record.attendance_id)
                                          }
                                          className="text-[#2b4d76] hover:text-blue-900 focus:outline-none transition-transform duration-200 hover:scale-110"
                                        >
                                          {expandedRowId ===
                                          record.attendance_id ? (
                                            <svg
                                              className="w-6 h-6"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              viewBox="0 0 24 24"
                                            >
                                              <path d="M5 15l7-7 7 7" />
                                            </svg>
                                          ) : (
                                            <svg
                                              className="w-6 h-6"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              viewBox="0 0 24 24"
                                            >
                                              <path d="M19 9l-7 7-7-7" />
                                            </svg>
                                          )}
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                  {expandedRowId === record.attendance_id && (
                                    <tr>
                                      <td colSpan="8" className="p-0">
                                        <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 border-t border-b border-gray-200">
                                          <div className="bg-white p-5 rounded-lg shadow-sm">
                                            <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                              <div className="w-8 h-8 bg-[#2b4d76] rounded-lg flex items-center justify-center">
                                                <svg
                                                  className="w-5 h-5 text-white"
                                                  fill="currentColor"
                                                  viewBox="0 0 20 20"
                                                >
                                                  <path
                                                    fillRule="evenodd"
                                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                                    clipRule="evenodd"
                                                  />
                                                </svg>
                                              </div>
                                              Individual Check-Ins & Check-Outs
                                            </h4>
                                            <div className="overflow-x-auto">
                                              <table className="min-w-full text-xs border border-gray-200 rounded-lg overflow-hidden">
                                                <thead className="bg-gradient-to-r from-[#2b4d76] to-[#3d5f8f] text-white">
                                                  <tr>
                                                    <th className="px-4 py-3 text-left font-semibold">
                                                      Session #
                                                    </th>
                                                    <th className="px-4 py-3 text-left font-semibold">
                                                      Check-In
                                                    </th>
                                                    <th className="px-4 py-3 text-left font-semibold">
                                                      Check-Out
                                                    </th>
                                                    <th className="px-4 py-3 text-left font-semibold">
                                                      Duration
                                                    </th>
                                                  </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                  {record.timeLogs.map(
                                                    (log, index) => (
                                                      <tr
                                                        key={index}
                                                        className="hover:bg-blue-50 transition-colors"
                                                      >
                                                        <td className="px-4 py-3">
                                                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                                                            {index + 1}
                                                          </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-700">
                                                          {formatTime(
                                                            log.check_in
                                                          )}
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-700">
                                                          {log.check_out ? (
                                                            formatTime(
                                                              log.check_out
                                                            )
                                                          ) : (
                                                            <span className="text-orange-600 font-medium">
                                                              Ongoing
                                                            </span>
                                                          )}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                          {log.check_in &&
                                                          log.check_out ? (
                                                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-semibold">
                                                              {calculateDuration(
                                                                log.check_in,
                                                                log.check_out
                                                              )}{" "}
                                                              hrs
                                                            </span>
                                                          ) : (
                                                            <span className="text-gray-400">
                                                              N/A
                                                            </span>
                                                          )}
                                                        </td>
                                                      </tr>
                                                    )
                                                  )}
                                                </tbody>
                                              </table>
                                            </div>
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

                      {/* Pagination */}
                      <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-white mx-4 rounded-b-xl shadow-md text-sm gap-2">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <span className="font-medium">
                            Showing {startIndex + 1} to{" "}
                            {Math.min(endIndex, sortedRecords.length)} of{" "}
                            {sortedRecords.length} entries
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 items-center">
                          <button
                            onClick={() =>
                              setCurrentPage((p) => Math.max(p - 1, 1))
                            }
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 border ${
                              currentPage === 1
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                : "bg-white text-gray-700 hover:bg-[#2b4d76] hover:text-white border-gray-300 shadow-sm hover:shadow"
                            }`}
                          >
                            Previous
                          </button>

                          <div className="flex gap-1">
                            {getPageNumbers().map((page, index) =>
                              page === "..." ? (
                                <span
                                  key={`ellipsis-${index}`}
                                  className="px-3 py-2 text-gray-500"
                                >
                                  ...
                                </span>
                              ) : (
                                <button
                                  key={page}
                                  onClick={() => setCurrentPage(page)}
                                  className={`px-3 py-1 rounded border bg-blue-500 text-white ${
                                    currentPage === page
                                      ? "bg-[#2b4d76] text-white shadow-lg transform scale-105 border-[#2b4d76]"
                                      : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300 shadow-sm"
                                  }`}
                                >
                                  {page}
                                </button>
                              )
                            )}
                          </div>

                          <button
                            onClick={() =>
                              setCurrentPage((p) => Math.min(p + 1, totalPages))
                            }
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 border ${
                              currentPage === totalPages
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                : "bg-white text-gray-700 hover:bg-[#2b4d76] hover:text-white border-gray-300 shadow-sm hover:shadow"
                            }`}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* {activeTab === "salary" && (
              <SalaryCalculator
                attendanceRecords={attendanceRecords}
                employees={employees}
              />
            )}
            {activeTab === "report" && (
              <EmployeeReport
                employees={employees}
                attendanceRecords={attendanceRecords}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            )} */}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
