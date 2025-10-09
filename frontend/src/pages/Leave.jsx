import React, { useState, useEffect } from "react";
import { format, differenceInDays, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import CompanyLogo from "../components/CompanyLogo";
import FileUpload from "../components/File/FileUpload";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchLeaveTypes,
  fetchEmployeeLeaveRequest,
  fetchEmployeeLeaveBalance,
} from "../utils/api";

const LeaveRequest = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [open, setOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [newLeave, setNewLeave] = useState({
    duration: "Single day",
    leave_type: null,
    from_date: format(new Date(), "yyyy-MM-dd"),
    to_date: "",
    reason: "",
    attachment: null,
    half_day_period: "",
  });
  const [quickLinks, setQuickLinks] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [calculatedDays, setCalculatedDays] = useState(1);

  const token = localStorage.getItem("token");
  const HeaderTitle = "Employee Leave Details";
  const employeesPerPage = 5;
  const navigate = useNavigate();

  const handleAuthenticationError = (msg) => {
    Swal.fire({
      icon: "error",
      title: "Session Expired",
      text: msg || "Please log in again.",
      confirmButtonColor: "#3b82f6",
    }).then(() => {
      localStorage.removeItem("token");
      sessionStorage.clear();
      navigate("/login");
    });
  };

  const calculateLeaveStats = () => {
    if (!leaveRequests.length)
      return { total: 0, approved: 0, rejected: 0, pending: 0 };

    const total = leaveRequests.length;
    const approved = leaveRequests.filter(
      (leave) =>
        leave.status === "Admin Approved" || leave.status === "HR Approved"
    ).length;
    const rejected = leaveRequests.filter(
      (leave) =>
        leave.status === "Admin Rejected" || leave.status === "HR Rejected"
    ).length;
    const pending = leaveRequests.filter(
      (leave) =>
        ![
          "Admin Approved",
          "HR Approved",
          "Admin Rejected",
          "HR Rejected",
        ].includes(leave.status)
    ).length;

    return { total, approved, rejected, pending };
  };

  const calculateLeaveDays = (fromDate, toDate, duration) => {
    if (!fromDate) return 0;

    if (duration === "Single day") {
      return 1;
    } else if (duration === "Half day") {
      return 0.5;
    } else if (duration === "Multiple days" && toDate) {
      try {
        const from = parseISO(fromDate);
        const to = parseISO(toDate);
        const days = differenceInDays(to, from) + 1;
        return Math.max(days, 1);
      } catch (error) {
        console.error("Error calculating days:", error);
        return 1;
      }
    }
    return 1;
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [links, dashboard, types, requests, balance] = await Promise.all([
        fetchDashboardLink(token),
        fetchDashboard(token),
        fetchLeaveTypes(token),
        fetchEmployeeLeaveRequest(token),
        fetchEmployeeLeaveBalance(token),
      ]);

      setQuickLinks(links);
      setDashboardData(dashboard);
      setLeaveTypes(types.leave_types || []);
      setLeaveBalance(balance);

      const leaveRequestsData = requests.results || requests || [];
      setLeaveRequests(leaveRequestsData);

      if (types.leave_types?.length) {
        setNewLeave((prev) => ({
          ...prev,
          leave_type: types.leave_types[0].id,
        }));
      }
    } catch (err) {
      console.error("Fetch error:", err);
      if (err.message.includes("Unauthorized")) {
        handleAuthenticationError();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load initial data",
          confirmButtonColor: "#3b82f6",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token)
      return handleAuthenticationError("No authentication token found.");
    fetchInitialData();
  }, [token]);

  useEffect(() => {
    const days = calculateLeaveDays(
      newLeave.from_date,
      newLeave.to_date,
      newLeave.duration
    );
    setCalculatedDays(days);
  }, [newLeave.from_date, newLeave.to_date, newLeave.duration]);

  const handleOpen = () => {
    setOpen(!open);
    if (!open) {
      setNewLeave({
        duration: "Single day",
        leave_type: leaveTypes[0]?.id || null,
        from_date: format(new Date(), "yyyy-MM-dd"),
        to_date: "",
        reason: "",
        attachment: null,
        half_day_period: "",
      });
      setCalculatedDays(1);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "attachment") {
      setNewLeave((prev) => ({ ...prev, attachment: files[0] }));
    } else {
      setNewLeave((prev) => {
        const updates = { [name]: value };

        if (name === "duration") {
          if (value !== "Half day") updates.half_day_period = "";
          if (value !== "Multiple days") updates.to_date = "";
          if (value === "Single day" && prev.from_date)
            updates.to_date = prev.from_date;
        }

        return { ...prev, ...updates };
      });
    }
  };

  const validateForm = () => {
    if (!newLeave.leave_type) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a leave type",
        confirmButtonColor: "#3b82f6",
      });
      return false;
    }
    if (!newLeave.from_date) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a from date",
        confirmButtonColor: "#3b82f6",
      });
      return false;
    }
    if (newLeave.duration === "Multiple days" && !newLeave.to_date) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a to date for multiple days leave",
        confirmButtonColor: "#3b82f6",
      });
      return false;
    }
    if (newLeave.duration === "Half day" && !newLeave.half_day_period) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a half day period",
        confirmButtonColor: "#3b82f6",
      });
      return false;
    }
    if (!newLeave.reason.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please provide a reason for leave",
        confirmButtonColor: "#3b82f6",
      });
      return false;
    }

    if (
      newLeave.duration === "Multiple days" &&
      newLeave.from_date &&
      newLeave.to_date
    ) {
      const from = parseISO(newLeave.from_date);
      const to = parseISO(newLeave.to_date);
      if (to < from) {
        Swal.fire({
          icon: "warning",
          title: "Validation Error",
          text: "To date cannot be before from date",
          confirmButtonColor: "#3b82f6",
        });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const formData = new FormData();
    Object.entries(newLeave).forEach(([key, val]) => {
      if (val && key !== "half_day_period") formData.append(key, val);
    });

    if (newLeave.duration === "Half day" && newLeave.half_day_period) {
      formData.append("half_day_period", newLeave.half_day_period);
    }

    try {
      const res = await fetch("http://localhost:8000/api/leave-requests/", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.status === 401) return handleAuthenticationError();

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Leave applied successfully!",
          confirmButtonColor: "#10b981",
          timer: 2000,
        });
        setOpen(false);
        setNewLeave({
          duration: "Single day",
          leave_type: leaveTypes[0]?.id || null,
          from_date: format(new Date(), "yyyy-MM-dd"),
          to_date: "",
          reason: "",
          attachment: null,
          half_day_period: "",
        });
        setCalculatedDays(1);

        const updatedRequests = await fetchEmployeeLeaveRequest(token);
        setLeaveRequests(updatedRequests.results || updatedRequests || []);

        const updatedBalance = await fetchEmployeeLeaveBalance(token);
        setLeaveBalance(updatedBalance);
      } else {
        const errData = await res.json();
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errData.message || "Failed to apply leave.",
          confirmButtonColor: "#3b82f6",
        });
      }
    } catch (err) {
      console.error("Submit error:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to server.",
        confirmButtonColor: "#3b82f6",
      });
    }
  };

  const leaveRequestsArray = Array.isArray(leaveRequests) ? leaveRequests : [];
  const filteredLeaveRequests = leaveRequestsArray.filter((leave) => {
    const name = leave.username || leave.employee_name || "";
    const searchLower = searchTerm.toLowerCase();
    return (
      name.toLowerCase().includes(searchLower) ||
      leave.leave_type_name?.toLowerCase().includes(searchLower)
    );
  });

  const leaveStats = calculateLeaveStats();
  const totalPages = Math.ceil(filteredLeaveRequests.length / employeesPerPage);
  const currentLeaveRequests = filteredLeaveRequests.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  const getStatusText = (leave) => {
    const map = {
      "Admin Approved": "Approved",
      "HR Approved": "HR Approved",
      "Admin Rejected": "Rejected",
      "HR Rejected": "Rejected",
    };
    return map[leave.status] || "Pending";
  };

  const getTotalDaysForLeave = (leave) => {
    return calculateLeaveDays(leave.from_date, leave.to_date, leave.duration);
  };

  const renderStatusBadge = (status) => {
    const statusText = getStatusText({ status });
    const base =
      "px-4 py-1.5 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide";
    switch (statusText) {
      case "Approved":
        return (
          <span
            className={`${base} bg-gradient-to-r from-green-500 to-green-600 text-white`}
          >
            ✓ Approved
          </span>
        );
      case "HR Approved":
        return (
          <span
            className={`${base} bg-gradient-to-r from-blue-500 to-blue-600 text-white`}
          >
            → HR Approved
          </span>
        );
      case "Rejected":
        return (
          <span
            className={`${base} bg-gradient-to-r from-red-500 to-red-600 text-white`}
          >
            ✕ Rejected
          </span>
        );
      default:
        return (
          <span
            className={`${base} bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 animate-pulse`}
          >
            ⏱ Pending
          </span>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div
        className="fixed lg:sticky top-0 h-screen
        bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 
        text-white w-72 p-6 overflow-y-auto z-50
        transform transition-transform duration-300 ease-in-out
        -translate-x-full lg:translate-x-0
        shadow-2xl"
      >
        {dashboardData && <CompanyLogo logoPath={dashboardData.company_logo} />}
        <Sidebar quickLinks={quickLinks} />
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header title={HeaderTitle} />

        {/* Leave Balance Overview */}
        {leaveBalance && (
          <div className="mx-4 mt-6 bg-[#2b4d76] rounded-2xl p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  🎯 Leave Balance Summary
                </h3>
                <p className="text-indigo-100 mt-1">
                  {leaveBalance.employee} • {leaveBalance.company} • Year{" "}
                  {leaveBalance.year}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-indigo-100 text-sm font-semibold">
                  Total Allocated
                </p>
                <p className="text-3xl font-bold mt-1">
                  {leaveBalance.total_allocated} days
                </p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-red-100 text-sm font-semibold">Total Used</p>
                <p className="text-3xl font-bold mt-1">
                  {leaveBalance.total_used} days
                </p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-green-100 text-sm font-semibold">
                  Total Remaining
                </p>
                <p className="text-3xl font-bold mt-1">
                  {leaveBalance.total_remaining} days
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {leaveBalance.leave_breakdown?.map((leave, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-5 text-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="bg-indigo-100 px-3 py-1 rounded-full">
                      <span className="text-indigo-700 font-bold text-xs uppercase">
                        {leave.code}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-indigo-600">
                        {leave.remaining_days}
                      </p>
                      <p className="text-xs text-gray-500">remaining</p>
                    </div>
                  </div>

                  <h4 className="font-bold text-gray-800 mb-3">
                    {leave.leave_type}
                  </h4>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Allocated:</span>
                      <span className="font-semibold text-gray-800">
                        {leave.total_allocated} days
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Used:</span>
                      <span className="font-semibold text-red-600">
                        {leave.used_days} days
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            (leave.remaining_days / leave.total_allocated) * 100
                          }%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 text-center mt-1">
                      {Math.round(
                        (leave.remaining_days / leave.total_allocated) * 100
                      )}
                      % available
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Leave Statistics Cards */}
        <div className="mx-4 mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-semibold">
                  Total Leaves
                </p>
                <p className="text-3xl font-bold mt-2">{leaveStats.total}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-full">
                <span className="text-2xl">📊</span>
              </div>
            </div>
            <div className="mt-4 text-blue-100 text-sm">
              All time leave requests
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-semibold">Approved</p>
                <p className="text-3xl font-bold mt-2">{leaveStats.approved}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-full">
                <span className="text-2xl">✅</span>
              </div>
            </div>
            <div className="mt-4 text-green-100 text-sm">
              Successfully approved leaves
            </div>
          </div>

          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-semibold">Pending</p>
                <p className="text-3xl font-bold mt-2">{leaveStats.pending}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-full">
                <span className="text-2xl">⏳</span>
              </div>
            </div>
            <div className="mt-4 text-yellow-100 text-sm">
              Waiting for approval
            </div>
          </div>

          <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm font-semibold">Rejected</p>
                <p className="text-3xl font-bold mt-2">{leaveStats.rejected}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-full">
                <span className="text-2xl">❌</span>
              </div>
            </div>
            <div className="mt-4 text-red-100 text-sm">
              Rejected leave requests
            </div>
          </div>
        </div>

        {/* Apply Modal */}
        {open && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-6 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  📝 Apply for Leave
                </h2>
                <button
                  onClick={handleOpen}
                  className="text-white hover:text-gray-200 text-3xl font-bold transition-colors"
                >
                  ×
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Leave Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="leave_type"
                    value={newLeave.leave_type || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                  >
                    <option value="" disabled>
                      Select leave type
                    </option>
                    {leaveTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Duration <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="duration"
                    value={newLeave.duration}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                  >
                    <option value="Half day">🕐 Half Day (0.5 days)</option>
                    <option value="Single day">📅 Single Day (1 day)</option>
                    <option value="Multiple days">📆 Multiple Days</option>
                  </select>
                </div>

                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border-2 border-indigo-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-700">
                        Total Leave Days
                      </p>
                      <p className="text-xs text-gray-500">
                        Calculated automatically
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-indigo-600">
                        {calculatedDays} {calculatedDays === 1 ? "day" : "days"}
                      </p>
                      {newLeave.duration === "Half day" && (
                        <p className="text-xs text-indigo-500 mt-1">
                          {newLeave.half_day_period === "first_half"
                            ? "🌅 First Half"
                            : newLeave.half_day_period === "second_half"
                            ? "🌆 Second Half"
                            : "Select period"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {newLeave.duration === "Half day" && (
                  <div className="bg-purple-50 p-4 rounded-xl border-2 border-purple-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Select Half Day Period{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="half_day_period"
                      value={newLeave.half_day_period}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 bg-white transition-all"
                    >
                      <option value="">-- Select Period --</option>
                      <option value="first_half">
                        🌅 First Half (Morning)
                      </option>
                      <option value="second_half">
                        🌆 Second Half (Afternoon)
                      </option>
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      From Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="from_date"
                      value={newLeave.from_date}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                    />
                  </div>
                  {newLeave.duration === "Multiple days" && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        To Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="to_date"
                        value={newLeave.to_date}
                        onChange={handleChange}
                        min={newLeave.from_date}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Reason for Leave <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="reason"
                    value={newLeave.reason}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Please provide a detailed reason for your leave request..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 resize-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Attachment (Optional)
                  </label>
                  <input
                    type="file"
                    name="attachment"
                    onChange={handleChange}
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Accepted formats: JPG, PNG, PDF (Max 5MB)
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 px-8 py-6 rounded-b-2xl flex justify-end gap-3 border-t">
                <button
                  onClick={handleOpen}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Submit Leave Request ({calculatedDays}{" "}
                  {calculatedDays === 1 ? "day" : "days"})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Leave Table */}

        <div className="mx-[10px]  text-white px-6 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 rounded-t mt-6 mb-0">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white"></h2>
          </div>
        </div>
        <div className="p-4">
          <div className="bg-white rounded-xl shadow-xl overflow-hidden">
            {/* Search & Apply */}
            <div className="mx-4 bg-[#2b4d76] text-white px-6 py-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 rounded-xl mt-6 mb-0 shadow-lg">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                📋 My Leave <span className="font-extrabold">Requests</span>
              </h2>
              <div className="flex gap-3 items-center w-full sm:w-auto">
                <div className="relative flex-1 sm:w-72">
                  <input
                    type="text"
                    placeholder="🔍 Search by name or leave type..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full px-4 py-2.5 pl-10 rounded-lg border-2 border-transparent focus:outline-none focus:border-white focus:ring-2 focus:ring-white text-gray-800 shadow-md transition-all"
                  />
                </div>
                <button
                  onClick={handleOpen}
                  className="bg-blue-700 text-white py-2.5 px-5 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap"
                >
                  + Apply for Leave
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                <p className="text-gray-500 mt-4">Loading leave requests...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border-t shadow-md rounded overflow-hidden">
                  <thead className="bg-gradient-to-r from-gray-50 to-indigo-50 border-b-2 border-indigo-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Sr No.
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Leave Type
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        From Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        To Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Duration
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Days
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Reason
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Documents
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Comments
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider text-nowrap">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentLeaveRequests.length ? (
                      currentLeaveRequests.map((leave, i) => {
                        const leaveDocumentUrl = leave.leave_document
                          ? `http://localhost:8000/${leave.leave_document}`
                          : "";
                        const totalDays = getTotalDaysForLeave(leave);

                        return (
                          <tr
                            key={i}
                            className="border-b hover:bg-blue-50 even:bg-gray-50 transition-all duration-150"
                          >
                            <td className="px-4 py-4 border-r text-nowrap ">
                              {(currentPage - 1) * employeesPerPage + i + 1}
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap font-medium text-gray-800">
                              {leave.username}
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold text-nowrap">
                                {leave.leave_type_name}
                              </span>
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              {leave.from_date}
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              {leave.to_date || "—"}
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold text-nowrap">
                                {leave.duration}
                              </span>
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold font-mono">
                                {totalDays} {totalDays === 1 ? "day" : "days"}
                              </span>
                            </td>
                            <td
                              className="px-4 py-4 border-r text-nowrap max-w-xs truncate"
                              title={leave.reason}
                            >
                              {leave.reason}
                            </td>
                            <td className="px-4 py-4 border-r text-nowrap">
                              <FileUpload
                                isView={true}
                                isCombine={false}
                                initialFiles={
                                  leaveDocumentUrl ? [leaveDocumentUrl] : []
                                }
                                accept=".jpg,.jpeg,.png,.pdf"
                                onFilesSelected={() => {}}
                                onDeletedFiles={() => {}}
                              />
                            </td>
                            <td
                              className="px-4 py-4 border-r text-nowrap max-w-xs truncate"
                              title={leave.comment}
                            >
                              {leave.comment || "—"}
                            </td>
                            <td className="px-4 py-4 text-nowrap">
                              {renderStatusBadge(leave.status)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="11"
                          className="text-center py-12 text-gray-500"
                        >
                          <div className="flex flex-col items-center gap-3">
                            <span className="text-5xl">📭</span>
                            <p className="font-semibold">
                              No leave requests found
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredLeaveRequests.length > employeesPerPage && (
            <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-white mt-4 rounded-xl shadow-lg text-sm gap-3">
              <span className="text-gray-700 font-medium">
                Showing{" "}
                <span className="font-bold text-blue-600">
                  {currentLeaveRequests.length}
                </span>{" "}
                out of{" "}
                <span className="font-bold text-blue-600">
                  {filteredLeaveRequests.length}
                </span>{" "}
                entries
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg bg-white border-2 border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white border-blue-600 shadow-md"
                        : "bg-white border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg bg-white border-2 border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveRequest;
