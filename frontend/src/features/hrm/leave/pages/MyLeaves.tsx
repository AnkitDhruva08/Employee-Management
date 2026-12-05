// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect } from "react";
import { format, differenceInDays, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Plus, CalendarCheck, CheckCircle2, Clock, XCircle, CalendarOff } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, StatCard, Card, EmptyState, PageLoader, Modal, Field } from "@/shared/components/ui";
import FileUpload from "@/shared/components/files/FileUpload";
import { toast } from "@/shared/components/feedback/Toast";
import {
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
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [calculatedDays, setCalculatedDays] = useState(1);

  const token = localStorage.getItem("token");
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
      const [types, requests, balance] = await Promise.all([
        fetchLeaveTypes(token),
        fetchEmployeeLeaveRequest(token),
        fetchEmployeeLeaveBalance(token),
      ]);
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
    switch (text) {
      case "Approved":
        return <span className="badge-green">Approved</span>;
      case "HR Approved":
        return <span className="badge-brand">HR approved</span>;
      case "Rejected":
        return <span className="badge-red">Rejected</span>;
      default:
        return <span className="badge-amber">Pending</span>;
    }
  };

  const pageButtons = (
    <div className="flex gap-1.5">
      <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="btn-secondary btn-sm">
        Previous
      </button>
      {Array.from({ length: totalPages }, (_, i) => (
        <button key={i + 1} onClick={() => setCurrentPage(i + 1)} className={`btn-sm ${currentPage === i + 1 ? "btn-primary" : "btn-secondary"}`}>
          {i + 1}
        </button>
      ))}
      <button
        onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="btn-secondary btn-sm"
      >
        Next
      </button>
    </div>
  );

  return (
    <AppShell title="My leaves">
      <PageHeader
        eyebrow="Time off"
        title="My leaves"
        description="Track your balance and manage your leave applications."
        actions={
          <button onClick={handleOpen} className="btn-primary">
            <Plus className="h-4 w-4" />
            Apply for leave
          </button>
        }
      />

      <div className="space-y-6">
        {/* Leave balance */}
        {leaveBalance && (
          <Card
            title="Leave balance"
            description={`${leaveBalance.employee} • ${leaveBalance.company} • Year ${leaveBalance.year}`}
          >
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: "Total allocated", value: leaveBalance.total_allocated, color: "text-ink-900" },
                { label: "Total used", value: leaveBalance.total_used, color: "text-red-600" },
                { label: "Total remaining", value: leaveBalance.total_remaining, color: "text-brand-600" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-ink-200/80 bg-ink-50 p-4">
                  <p className="text-xs font-semibold text-ink-500">{item.label}</p>
                  <p className={`mt-1 text-2xl font-bold ${item.color}`}>
                    {item.value} <span className="text-sm font-semibold text-ink-500">days</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {leaveBalance.leave_breakdown?.map((leave, index) => (
                <div key={index} className="rounded-xl border border-ink-200/80 bg-white p-4 transition-colors hover:border-brand-200">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="badge-brand">{leave.code}</span>
                    <div className="text-right">
                      <p className="text-lg font-bold text-brand-600">{leave.remaining_days}</p>
                      <p className="text-[11px] text-ink-400">remaining</p>
                    </div>
                  </div>
                  <h4 className="mb-3 text-sm font-semibold text-ink-800">{leave.leave_type}</h4>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-500">Allocated</span>
                      <span className="font-semibold text-ink-700">{leave.total_allocated}d</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-500">Used</span>
                      <span className="font-semibold text-red-600">{leave.used_days}d</span>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-ink-100">
                    <div
                      className="h-1.5 rounded-full bg-brand-600 transition-all duration-300"
                      style={{ width: `${Math.min((leave.remaining_days / leave.total_allocated) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-center text-[11px] text-ink-400">
                    {Math.round((leave.remaining_days / leave.total_allocated) * 100)}% available
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* KPI row */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total leaves" value={leaveStats.total} icon={CalendarCheck} tone="brand" />
          <StatCard label="Approved" value={leaveStats.approved} icon={CheckCircle2} tone="green" />
          <StatCard label="Pending" value={leaveStats.pending} icon={Clock} tone="amber" />
          <StatCard label="Rejected" value={leaveStats.rejected} icon={XCircle} tone="red" />
        </div>

        {/* Requests */}
        <Card
          title="My leave requests"
          description="Track and manage your leave applications"
          bodyClassName="p-0"
          actions={
            <input
              type="text"
              placeholder="Search by name or leave type..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="form-input w-64 !py-2 text-xs"
            />
          }
        >
          {loading ? (
            <PageLoader label="Loading leave requests…" />
          ) : currentLeaveRequests.length === 0 ? (
            <EmptyState icon={CalendarOff} title="No leave requests found" description="Applications you submit will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    {["Sr no.", "Name", "Leave type", "From date", "To date", "Duration", "Days", "Reason", "Documents", "Comments", "Status"].map((col) => (
                      <th key={col} className="whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentLeaveRequests.map((leave, i) => {
                    const leaveDocumentUrl = leave.leave_document ? `${BACKEND_URL}/${leave.leave_document}` : "";
                    const totalDays = getTotalDaysForLeave(leave);
                    return (
                      <tr key={i}>
                        <td className="whitespace-nowrap text-xs font-semibold text-ink-400">
                          {String((currentPage - 1) * employeesPerPage + i + 1).padStart(2, "0")}
                        </td>
                        <td className="whitespace-nowrap font-medium text-ink-900">{leave.username}</td>
                        <td className="whitespace-nowrap">
                          <span className="badge-brand">{leave.leave_type_name}</span>
                        </td>
                        <td className="whitespace-nowrap">{leave.from_date}</td>
                        <td className="whitespace-nowrap">{leave.to_date || "—"}</td>
                        <td className="whitespace-nowrap">
                          <span className="badge-violet">{leave.duration}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="badge-slate">
                            {totalDays} {totalDays === 1 ? "day" : "days"}
                          </span>
                        </td>
                        <td className="max-w-xs truncate whitespace-nowrap" title={leave.reason}>
                          {leave.reason}
                        </td>
                        <td className="whitespace-nowrap">
                          <FileUpload
                            isView={true}
                            isCombine={false}
                            initialFiles={leaveDocumentUrl ? [leaveDocumentUrl] : []}
                            accept=".jpg,.jpeg,.png,.pdf"
                            onFilesSelected={() => {}}
                            onDeletedFiles={() => {}}
                          />
                        </td>
                        <td className="max-w-xs truncate whitespace-nowrap" title={leave.comment}>
                          {leave.comment || "—"}
                        </td>
                        <td className="whitespace-nowrap">{renderStatusBadge(leave.status)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Pagination */}
        {!loading && filteredLeaveRequests.length > employeesPerPage && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <span className="text-xs text-ink-500">
              Showing <span className="font-semibold text-ink-800">{currentLeaveRequests.length}</span> of{" "}
              <span className="font-semibold text-ink-800">{filteredLeaveRequests.length}</span> entries
            </span>
            {pageButtons}
          </div>
        )}
      </div>

      {/* Apply for leave modal */}
      {open && (
        <Modal
          size="md"
          title="Apply for leave"
          onClose={handleOpen}
          footer={
            <>
              <button type="button" onClick={handleOpen} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleSubmit} className="btn-primary">
                Submit request ({calculatedDays} {calculatedDays === 1 ? "day" : "days"})
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Leave type" required>
              <select name="leave_type" value={newLeave.leave_type || ""} onChange={handleChange} className="form-input">
                <option value="" disabled>Select leave type</option>
                {leaveTypes.map((type) => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Duration" required>
              <select name="duration" value={newLeave.duration} onChange={handleChange} className="form-input">
                <option value="Half day">Half Day (0.5 days)</option>
                <option value="Single day">Single Day (1 day)</option>
                <option value="Multiple days">Multiple Days</option>
              </select>
            </Field>

            <div className="flex items-center justify-between rounded-xl border border-ink-200/80 bg-ink-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-ink-700">Total leave days</p>
                <p className="mt-0.5 text-[11px] text-ink-400">Calculated automatically</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-brand-600">
                  {calculatedDays} {calculatedDays === 1 ? "day" : "days"}
                </p>
                {newLeave.duration === "Half day" && newLeave.half_day_period && (
                  <p className="mt-0.5 text-[11px] text-ink-400">
                    {newLeave.half_day_period === "first_half" ? "Morning" : "Afternoon"}
                  </p>
                )}
              </div>
            </div>

            {newLeave.duration === "Half day" && (
              <Field label="Half day period" required>
                <select name="half_day_period" value={newLeave.half_day_period} onChange={handleChange} className="form-input">
                  <option value="">-- Select Period --</option>
                  <option value="first_half">First Half (Morning)</option>
                  <option value="second_half">Second Half (Afternoon)</option>
                </select>
              </Field>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="From date" required>
                <input type="date" name="from_date" value={newLeave.from_date} onChange={handleChange} className="form-input" />
              </Field>
              {newLeave.duration === "Multiple days" && (
                <Field label="To date" required>
                  <input type="date" name="to_date" value={newLeave.to_date} onChange={handleChange} min={newLeave.from_date} className="form-input" />
                </Field>
              )}
            </div>

            <Field label="Reason for leave" required>
              <textarea
                name="reason"
                value={newLeave.reason}
                onChange={handleChange}
                rows={4}
                placeholder="Please provide a detailed reason for your leave request..."
                className="form-input resize-none"
              />
            </Field>

            <Field label="Attachment (optional)" hint="Accepted: JPG, PNG, PDF (Max 5MB)">
              <input
                type="file"
                name="attachment"
                onChange={handleChange}
                accept=".jpg,.jpeg,.png,.pdf"
                className="form-input file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
              />
            </Field>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default LeaveRequest;
