// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect } from "react";
import { format, differenceInDays, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2, PlusCircle } from "lucide-react";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import FileUpload from "@/shared/components/files/FileUpload";
import { toast } from "@/shared/components/feedback/Toast";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchLeaveTypes,
  fetchEmployeeLeaveRequest,
  fetchEmployeeLeaveBalance,
} from "@/shared/api";

import { BACKEND_URL } from "@/config";

const LeaveRequest = () => {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<any>(null);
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
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [calculatedDays, setCalculatedDays] = useState(1);

  const token = localStorage.getItem("token");
  const HeaderTitle = "Employee Leave Details";
  const employeesPerPage = 5;
  const navigate = useNavigate();

  const handleAuthenticationError = (msg?: string) => {
    toast.error("Session Expired", msg || "Please log in again.");
    setTimeout(() => {
      localStorage.removeItem("token");
      sessionStorage.clear();
      navigate("/login");
    }, 1500);
  };

  const calculateLeaveStats = () => {
    if (!leaveRequests.length)
      return { total: 0, approved: 0, rejected: 0, pending: 0 };
    const total = leaveRequests.length;
    const approved = leaveRequests.filter(
      (l) => l.status === "Admin Approved" || l.status === "HR Approved"
    ).length;
    const rejected = leaveRequests.filter(
      (l) => l.status === "Admin Rejected" || l.status === "HR Rejected"
    ).length;
    const pending = leaveRequests.filter(
      (l) =>
        !["Admin Approved", "HR Approved", "Admin Rejected", "HR Rejected"].includes(l.status)
    ).length;
    return { total, approved, rejected, pending };
  };

  const calculateLeaveDays = (fromDate, toDate, duration) => {
    if (!fromDate) return 0;
    if (duration === "Single day") return 1;
    if (duration === "Half day") return 0.5;
    if (duration === "Multiple days" && toDate) {
      try {
        const from = parseISO(fromDate);
        const to = parseISO(toDate);
        return Math.max(differenceInDays(to, from) + 1, 1);
      } catch {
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
      setLeaveRequests(requests.results || requests || []);
      if (types.leave_types?.length) {
        setNewLeave((prev) => ({ ...prev, leave_type: types.leave_types[0].id }));
      }
    } catch (err) {
      console.error("Fetch error:", err);
      if (err.message?.includes("Unauthorized")) {
        handleAuthenticationError();
      } else {
        toast.error("Error", "Failed to load initial data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return handleAuthenticationError("No authentication token found.");
    fetchInitialData();
  }, [token]);

  useEffect(() => {
    setCalculatedDays(
      calculateLeaveDays(newLeave.from_date, newLeave.to_date, newLeave.duration)
    );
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
          if (value === "Single day" && prev.from_date) updates.to_date = prev.from_date;
        }
        return { ...prev, ...updates };
      });
    }
  };

  const validateForm = () => {
    if (!newLeave.leave_type) {
      toast.error("Validation Error", "Please select a leave type.");
      return false;
    }
    if (!newLeave.from_date) {
      toast.error("Validation Error", "Please select a from date.");
      return false;
    }
    if (newLeave.duration === "Multiple days" && !newLeave.to_date) {
      toast.error("Validation Error", "Please select a to date for multiple days leave.");
      return false;
    }
    if (newLeave.duration === "Half day" && !newLeave.half_day_period) {
      toast.error("Validation Error", "Please select a half day period.");
      return false;
    }
    if (!newLeave.reason.trim()) {
      toast.error("Validation Error", "Please provide a reason for leave.");
      return false;
    }
    if (newLeave.duration === "Multiple days" && newLeave.from_date && newLeave.to_date) {
      if (parseISO(newLeave.to_date) < parseISO(newLeave.from_date)) {
        toast.error("Validation Error", "To date cannot be before from date.");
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
      const res = await fetch(`${BACKEND_URL}/api/leave-requests/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.status === 401) return handleAuthenticationError();
      if (res.ok) {
        toast.success("Success!", "Leave applied successfully.");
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
        toast.error("Error", errData.message || "Failed to apply leave.");
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Error", "Failed to connect to server.");
    }
  };

  const leaveRequestsArray = Array.isArray(leaveRequests) ? leaveRequests : [];
  const filteredLeaveRequests = leaveRequestsArray.filter((leave) => {
    const name = leave.username || leave.employee_name || "";
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.leave_type_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const leaveStats = calculateLeaveStats();
  const totalPages = Math.ceil(filteredLeaveRequests.length / employeesPerPage);
  const currentLeaveRequests = filteredLeaveRequests.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  const getStatusText = (status) => {
    const map = {
      "Admin Approved": "Approved",
      "HR Approved": "HR Approved",
      "Admin Rejected": "Rejected",
      "HR Rejected": "Rejected",
    };
    return map[status] || "Pending";
  };

  const getTotalDaysForLeave = (leave) =>
    calculateLeaveDays(leave.from_date, leave.to_date, leave.duration);

  const renderStatusBadge = (status) => {
    const text = getStatusText(status);
    const base =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border";
    switch (text) {
      case "Approved":
        return (
          <span className={`${base} bg-green-50 text-green-700 border-green-200/60`}>
            ✓ Approved
          </span>
        );
      case "HR Approved":
        return (
          <span className={`${base} bg-blue-50 text-blue-700 border-blue-200/60`}>
            → HR Approved
          </span>
        );
      case "Rejected":
        return (
          <span className={`${base} bg-red-50 text-red-700 border-red-200/60`}>
            ✕ Rejected
          </span>
        );
      default:
        return (
          <span className={`${base} bg-yellow-50 text-yellow-700 border-yellow-200/60`}>
            ⏱ Pending
          </span>
        );
    }
  };

  const statCards = [
    { label: "Total Leaves", value: leaveStats.total, color: "bg-blue-50 text-blue-700 border-blue-200/60", dot: "bg-blue-500" },
    { label: "Approved", value: leaveStats.approved, color: "bg-green-50 text-green-700 border-green-200/60", dot: "bg-green-500" },
    { label: "Pending", value: leaveStats.pending, color: "bg-yellow-50 text-yellow-700 border-yellow-200/60", dot: "bg-yellow-500" },
    { label: "Rejected", value: leaveStats.rejected, color: "bg-red-50 text-red-700 border-red-200/60", dot: "bg-red-500" },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ {HeaderTitle}
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Leave Balance */}
          {leaveBalance && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  Leave <span className="text-blue-600">Balance</span>
                </h2>
                <p className="text-xs font-medium text-slate-400 mt-0.5">
                  {leaveBalance.employee} • {leaveBalance.company} • Year {leaveBalance.year}
                </p>
              </div>

              {/* Summary row */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "Total Allocated", value: leaveBalance.total_allocated, color: "text-slate-800" },
                  { label: "Total Used", value: leaveBalance.total_used, color: "text-red-600" },
                  { label: "Total Remaining", value: leaveBalance.total_remaining, color: "text-blue-600" },
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                    <p className={`text-2xl font-black mt-1 ${item.color}`}>{item.value} <span className="text-sm font-semibold">days</span></p>
                  </div>
                ))}
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {leaveBalance.leave_breakdown?.map((leave, index) => (
                  <div key={index} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 hover:border-blue-300 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        {leave.code}
                      </span>
                      <div className="text-right">
                        <p className="text-lg font-black text-blue-600">{leave.remaining_days}</p>
                        <p className="text-[10px] text-slate-400">remaining</p>
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-slate-700 mb-3">{leave.leave_type}</h4>
                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Allocated</span>
                        <span className="font-semibold text-slate-700">{leave.total_allocated}d</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Used</span>
                        <span className="font-semibold text-red-600">{leave.used_days}d</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 mt-3">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((leave.remaining_days / leave.total_allocated) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 text-center mt-1">
                      {Math.round((leave.remaining_days / leave.total_allocated) * 100)}% available
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {statCards.map((card) => (
              <div key={card.label} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-2 h-2 rounded-full ${card.dot}`} />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.label}</p>
                </div>
                <p className="text-3xl font-black text-slate-800">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Table Section */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            {/* Top bar */}
            <div className="px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  My Leave <span className="text-blue-600">Requests</span>
                </h2>
                <p className="text-xs font-medium text-slate-400 mt-0.5">
                  Track and manage your leave applications
                </p>
              </div>
              <div className="flex gap-2 items-center w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search by name or leave type..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="w-full sm:w-64 px-3.5 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
                <button
                  onClick={handleOpen}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2 whitespace-nowrap"
                >
                  + Apply for Leave
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="relative w-10 h-10 mx-auto mb-3">
                    <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
                    <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Loading leave requests...
                  </p>
                </div>
              ) : (
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {["Sr No.", "Name", "Leave Type", "From Date", "To Date", "Duration", "Days", "Reason", "Documents", "Comments", "Status"].map((col) => (
                        <th key={col} className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentLeaveRequests.length ? (
                      currentLeaveRequests.map((leave, i) => {
                        const leaveDocumentUrl = leave.leave_document
                          ? `${BACKEND_URL}/${leave.leave_document}`
                          : "";
                        const totalDays = getTotalDaysForLeave(leave);
                        return (
                          <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                            <td className="px-4 py-3 text-xs font-bold text-slate-400 whitespace-nowrap">
                              {String((currentPage - 1) * employeesPerPage + i + 1).padStart(2, "0")}
                            </td>
                            <td className="px-4 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                              {leave.username}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                                {leave.leave_type_name}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{leave.from_date}</td>
                            <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{leave.to_date || "—"}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200/60">
                                {leave.duration}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-200/60">
                                {totalDays} {totalDays === 1 ? "day" : "days"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap max-w-xs truncate" title={leave.reason}>
                              {leave.reason}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <FileUpload
                                isView={true}
                                isCombine={false}
                                initialFiles={leaveDocumentUrl ? [leaveDocumentUrl] : []}
                                accept=".jpg,.jpeg,.png,.pdf"
                                onFilesSelected={() => {}}
                                onDeletedFiles={() => {}}
                              />
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap max-w-xs truncate" title={leave.comment}>
                              {leave.comment || "—"}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {renderStatusBadge(leave.status)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={11} className="px-4 py-12 text-center text-xs font-semibold text-slate-400">
                          No leave requests found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Pagination */}
          {!loading && filteredLeaveRequests.length > employeesPerPage && (
            <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
              <span className="text-xs font-medium text-slate-400">
                Showing{" "}
                <span className="text-slate-700 font-bold">{currentLeaveRequests.length}</span>{" "}
                of{" "}
                <span className="text-slate-700 font-bold">{filteredLeaveRequests.length}</span>{" "}
                entries
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                      currentPage === i + 1
                        ? "bg-gradient-to-r from-blue-600 to-cyan-600 border-transparent text-white shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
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
        </div>
      </main>

      {/* Apply for Leave Modal */}
      {open && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-7 py-5 sticky top-0 bg-white z-10 rounded-t-2xl">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">Apply for Leave</h3>
                <p className="text-xs text-slate-400 mt-0.5">Fill in the details to submit your leave request</p>
              </div>
              <button
                onClick={handleOpen}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="px-7 py-6 space-y-4">
              {/* Leave Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="leave_type"
                  value={newLeave.leave_type || ""}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                >
                  <option value="" disabled>Select leave type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Duration <span className="text-red-500">*</span>
                </label>
                <select
                  name="duration"
                  value={newLeave.duration}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                >
                  <option value="Half day">Half Day (0.5 days)</option>
                  <option value="Single day">Single Day (1 day)</option>
                  <option value="Multiple days">Multiple Days</option>
                </select>
              </div>

              {/* Calculated Days */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Leave Days</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Calculated automatically</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-blue-600">
                    {calculatedDays} {calculatedDays === 1 ? "day" : "days"}
                  </p>
                  {newLeave.duration === "Half day" && newLeave.half_day_period && (
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {newLeave.half_day_period === "first_half" ? "Morning" : "Afternoon"}
                    </p>
                  )}
                </div>
              </div>

              {/* Half day period */}
              {newLeave.duration === "Half day" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Half Day Period <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="half_day_period"
                    value={newLeave.half_day_period}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                  >
                    <option value="">-- Select Period --</option>
                    <option value="first_half">First Half (Morning)</option>
                    <option value="second_half">Second Half (Afternoon)</option>
                  </select>
                </div>
              )}

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    From Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="from_date"
                    value={newLeave.from_date}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                  />
                </div>
                {newLeave.duration === "Multiple days" && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      To Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="to_date"
                      value={newLeave.to_date}
                      onChange={handleChange}
                      min={newLeave.from_date}
                      className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Reason */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Reason for Leave <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="reason"
                  value={newLeave.reason}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Please provide a detailed reason for your leave request..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all resize-none"
                />
              </div>

              {/* Attachment */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Attachment <span className="text-slate-300">(Optional)</span>
                </label>
                <input
                  type="file"
                  name="attachment"
                  onChange={handleChange}
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500/50 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">Accepted: JPG, PNG, PDF (Max 5MB)</p>
              </div>
            </div>

            {/* Modal footer */}
            <div className="bg-slate-50 px-7 py-5 rounded-b-2xl flex justify-end gap-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={handleOpen}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
              >
                Submit Request ({calculatedDays} {calculatedDays === 1 ? "day" : "days"})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveRequest;