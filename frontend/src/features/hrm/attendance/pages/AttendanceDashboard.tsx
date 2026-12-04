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
  fetchEmployeesAttendance,
} from "@/shared/api";
import { useNavigate } from "react-router-dom";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader } from "@/shared/components/ui";
import { Download, CalendarX, ChevronUp, ChevronDown } from "lucide-react";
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
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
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

  // Shared react-select styles matching the design tokens (ink / brand)
  const selectStyles = {
    control: (base, { isFocused }) => ({
      ...base,
      backgroundColor: "#ffffff",
      borderColor: isFocused ? "#f06010" : "#e1e5ef",
      borderRadius: "0.75rem",
      fontSize: "14px",
      color: "#262b3e",
      boxShadow: isFocused ? "0 0 0 4px rgb(69 96 255 / 0.1)" : "none",
      minHeight: "42px",
      "&:hover": { borderColor: "#ffa970" },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#ffffff",
      border: "1px solid #e1e5ef",
      borderRadius: "0.75rem",
      boxShadow: "0 14px 34px -12px rgb(168 54 11 / 0.22)",
      fontSize: "14px",
      zIndex: 20,
    }),
    option: (base, { isFocused, isSelected }) => ({
      ...base,
      backgroundColor: isSelected ? "#CC4309" : isFocused ? "#fff5ed" : "#ffffff",
      color: isSelected ? "#ffffff" : "#262b3e",
      fontSize: "14px",
    }),
    singleValue: (base) => ({ ...base, color: "#262b3e", fontSize: "14px" }),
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
        backgroundColor: ["rgba(47,68,242,0.18)", "rgba(14,174,179,0.18)", "rgba(139,92,246,0.18)", "rgba(245,158,11,0.18)", "rgba(16,185,129,0.18)", "rgba(239,68,68,0.18)"],
        borderColor: ["#CC4309", "#0EAEB3", "#8B5CF6", "#F59E0B", "#10B981", "#EF4444"],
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
        backgroundColor: "rgba(47,68,242,0.18)",
        borderColor: "#CC4309",
        borderWidth: 2,
        borderRadius: 6,
      }],
    };
  };

  const chartOptions = {
    maintainAspectRatio: true,
    responsive: true,
    plugins: {
      legend: { labels: { color: "#6A728B", font: { size: 11, weight: "600" } } },
    },
    scales: {
      y: { ticks: { color: "#6A728B", font: { size: 11 } }, grid: { color: "#C9CFDC" } },
      x: { ticks: { color: "#6A728B", font: { size: 11 } }, grid: { color: "#C9CFDC" } },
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
      <AppShell title="Attendance">
        <PageLoader label="Loading attendance records…" />
      </AppShell>
    );
  }

  const pageButton = (extra = "") => `btn-sm ${extra}`;

  return (
    <AppShell title="Attendance">
      <PageHeader
        eyebrow="HRM"
        title="Attendance"
        description="Monitor and manage employee attendance records."
        actions={
          <button onClick={handleExportExcel} className="btn-primary">
            <Download className="h-4 w-4" />
            Export Excel
          </button>
        }
      />

      {/* Filters */}
      <Card
        title="Filter records"
        className="mb-6"
        actions={
          <button
            onClick={() => {
              setSelectedMonth(new Date().getMonth() + 1);
              setSelectedYear(new Date().getFullYear());
              setSelectedEmployee("all");
              setDateFilter({ type: "", date: "", start: "", end: "" });
            }}
            className="btn-ghost btn-sm"
          >
            Clear filters
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div>
            <label className="form-label">Month</label>
            <Select
              options={monthOptions}
              value={monthOptions.find((o) => o.value === selectedMonth)}
              onChange={(o) => setSelectedMonth(o.value)}
              styles={selectStyles}
            />
          </div>

          <div>
            <label className="form-label">Year</label>
            <Select
              options={yearOptions}
              value={yearOptions.find((o) => o.value === selectedYear)}
              onChange={(o) => setSelectedYear(o.value)}
              styles={selectStyles}
            />
          </div>

          {(roleId === 1 || roleId === 2 || isCompany) && (
            <div>
              <label className="form-label">Employee</label>
              <Select
                options={employeeOptions}
                value={employeeOptions.find((o) => o.value === selectedEmployee)}
                onChange={(o) => setSelectedEmployee(o.value)}
                styles={selectStyles}
              />
            </div>
          )}

          <div>
            <label className="form-label">Specific date</label>
            <input
              type="date"
              className="form-input"
              value={dateFilter.type === "date" ? dateFilter.date : ""}
              onChange={(e) => setDateFilter({ type: "date", date: e.target.value, start: "", end: "" })}
            />
          </div>

          <div>
            <label className="form-label">Start date</label>
            <input
              type="date"
              className="form-input"
              value={dateFilter.type === "range" ? dateFilter.start : ""}
              onChange={(e) => setDateFilter((prev) => ({ ...prev, type: "range", start: e.target.value }))}
            />
          </div>

          <div>
            <label className="form-label">End date</label>
            <input
              type="date"
              className="form-input"
              value={dateFilter.type === "range" ? dateFilter.end : ""}
              onChange={(e) => setDateFilter((prev) => ({ ...prev, type: "range", end: e.target.value }))}
            />
          </div>
        </div>
      </Card>

      {attendanceRecords.length === 0 ? (
        <Card>
          <EmptyState icon={CalendarX} title="No attendance records found" description="Try adjusting the filters to see data." />
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Attendance status distribution">
              <Bar data={getAttendanceChartData()} options={chartOptions} />
            </Card>
            <Card title="Total hours spent by employee">
              <Bar data={getHoursSpentChartData()} options={chartOptions} />
            </Card>
          </div>

          {/* Records */}
          <Card
            title="Employee attendance records"
            description={`${sortedRecords.length} total records`}
            bodyClassName="p-0"
            actions={
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-ink-500">Rows</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                  className="form-input !w-auto !py-1.5 text-xs"
                >
                  {[5, 10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>{n} per page</option>
                  ))}
                </select>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    {["Employee", "Date", "First check-in", "Last check-out", "Hours spent", "Sessions", "Status", "Details"].map((col) => (
                      <th key={col} className="whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((record) => {
                    const employee = getEmployeeById(record.employee_id);
                    return (
                      <React.Fragment key={`${record.attendance_id}-${record.date}`}>
                        <tr>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <img
                                className="h-8 w-8 rounded-full border border-ink-200 object-cover"
                                src={
                                  employee?.avatar ||
                                  `https://placehold.co/28x28/2F44F2/ffffff?text=${record.user_name?.substring(0, 2)}`
                                }
                                alt={record.user_name}
                              />
                              <span className="whitespace-nowrap font-medium text-ink-900">{record.user_name}</span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap">{record.date}</td>
                          <td className="whitespace-nowrap">{formatTime(record.check_in)}</td>
                          <td className="whitespace-nowrap">{formatTime(record.check_out)}</td>
                          <td>
                            <span className="badge-brand">{record.totalHours} hrs</span>
                          </td>
                          <td>
                            <span className="badge-slate">{record.timeLogs?.length || 0}</span>
                          </td>
                          <td>
                            <span className={record.status === "Present" ? "badge-green" : record.status === "Absent" ? "badge-red" : "badge-slate"}>
                              {record.status}
                            </span>
                          </td>
                          <td>
                            {record.timeLogs?.length > 0 && (
                              <button onClick={() => toggleRow(record.attendance_id)} className="btn-icon" title="Toggle sessions">
                                {expandedRowId === record.attendance_id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </button>
                            )}
                          </td>
                        </tr>

                        {/* Expanded sessions row */}
                        {expandedRowId === record.attendance_id && (
                          <tr>
                            <td colSpan={8} className="!py-2">
                              <div className="overflow-hidden rounded-xl border border-ink-200/80 bg-ink-50">
                                <div className="border-b border-ink-100 px-4 py-2.5">
                                  <p className="text-xs font-semibold text-ink-600">Individual check-in / check-out sessions</p>
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="table">
                                    <thead>
                                      <tr>
                                        {["Session #", "Check-in", "Check-out", "Duration"].map((h) => (
                                          <th key={h}>{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {record.timeLogs.map((log, index) => (
                                        <tr key={index}>
                                          <td>
                                            <span className="badge-brand">{index + 1}</span>
                                          </td>
                                          <td>{formatTime(log.check_in)}</td>
                                          <td>
                                            {log.check_out ? (
                                              formatTime(log.check_out)
                                            ) : (
                                              <span className="badge-green">Ongoing</span>
                                            )}
                                          </td>
                                          <td>
                                            {log.check_in && log.check_out ? (
                                              <span className="badge-aqua">{calculateDuration(log.check_in, log.check_out)} hrs</span>
                                            ) : (
                                              <span className="text-xs text-ink-400">N/A</span>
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
          </Card>

          {/* Pagination */}
          {sortedRecords.length > 0 && (
            <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <span className="text-xs text-ink-500">
                Showing <span className="font-semibold text-ink-800">{startIndex + 1}</span>–
                <span className="font-semibold text-ink-800">{Math.min(endIndex, sortedRecords.length)}</span> of{" "}
                <span className="font-semibold text-ink-800">{sortedRecords.length}</span> entries
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className={pageButton("btn-secondary")}
                >
                  Previous
                </button>
                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-2 py-1.5 text-xs font-semibold text-ink-400">...</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={pageButton(currentPage === page ? "btn-primary" : "btn-secondary")}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={pageButton("btn-secondary")}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
};

export default Attendance;
