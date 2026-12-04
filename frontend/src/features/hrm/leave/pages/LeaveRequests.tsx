"use client";
import React, { useEffect, useState } from "react";
import { Search, Plus, X, Check, Ban, FileText, ChevronLeft, ChevronRight, Loader2, Layers, Pencil, Trash2 } from "lucide-react";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import FileUpload from "@/shared/components/files/FileUpload";
import { fetchDashboardLink, fetchDashboard, fetchLeaveTypes, fetchLeaveRequests } from "@/shared/api";
import { toast } from "@/shared/components/feedback/Toast";

import { BACKEND_URL } from "@/config";

const LeaveTable = () => {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 5;
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Leave Type Modals & Operations state
  const [addLeaveTypeModal, setAddLeaveTypeModal] = useState(false);
  const [editingLeaveTypeId, setEditingLeaveTypeId] = useState<any>(null); 
  const [newLeaveTypeName, setNewLeaveTypeName] = useState("");
  const [newLeaveTypeCode, setNewLeaveTypeCode] = useState("");
  const [newLeaveTypeDays, setNewLeaveTypeDays] = useState(0);
  
  const [comment, setComment] = useState("");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [halfDayPeriod, setHalfDayPeriod] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const HeaderTitle = "Employee Leave Requests";
  const token = localStorage.getItem("token");
  const roleId = Number(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";

  const fetchLinksAndData = async () => {
    try {
      const links = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const leaveTypesData = await fetchLeaveTypes(token);
      const leaveRequestsData = await fetchLeaveRequests(token);
      console.log("Fetched Leave Requests Data:", leaveRequestsData);
      
      setLeaveRequests(leaveRequestsData.data || leaveRequestsData || []);
      setQuickLinks(links);
      setDashboardData(dashboard);
      setLeaveTypes(leaveTypesData.leave_types || leaveTypesData || []);
    } catch (err) {
      console.error("Failed to fetch dashboard contextual lines:", err);
      toast.error("Authentication Fault", "Session credentials could not be verified.");
    }
  };

  useEffect(() => {
    if (token) fetchLinksAndData();
  }, [token]);

  const handleSaveLeaveType = async () => {
    if (!newLeaveTypeName.trim() || !newLeaveTypeCode.trim()) {
      toast.error("Validation Error", "Please write a valid name and code identifier prefix.");
      return;
    }

    const endpoint = editingLeaveTypeId 
      ? `${BACKEND_URL}/api/leave-types/${editingLeaveTypeId}/`
      : `${BACKEND_URL}/api/leave-types/`;
      
    const method = editingLeaveTypeId ? "PUT" : "POST";

    try {
      setActionLoading(true);
      const res = await fetch(endpoint, {
        method: method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newLeaveTypeName, code: newLeaveTypeCode, default_days: newLeaveTypeDays }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to commit leave type mutation configuration.");

      toast.success(
        "Success", 
        editingLeaveTypeId ? `"${newLeaveTypeName}" updated configurations successfully.` : `"${newLeaveTypeName}" integrated smoothly.`
      );
      
      const updatedLeaveTypes = await fetchLeaveTypes(token);
      setLeaveTypes(updatedLeaveTypes.leave_types || updatedLeaveTypes || []);
      closeLeaveTypeModal();
    } catch (err) {
      toast.error("Submission Error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteLeaveType = async (id, name) => {
    if (!window.confirm(`Are you sure you want to completely remove "${name}" leave blueprint policy?`)) return;
    
    try {
      setActionLoading(true);
      const res = await fetch(`${BACKEND_URL}/api/leave-types/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Deletions processing rejected by core server lines.");
      }

      toast.success("Policy Removed", `"${name}" configuration records purged perfectly.`);
      const updatedLeaveTypes = await fetchLeaveTypes(token);
      setLeaveTypes(updatedLeaveTypes.leave_types || updatedLeaveTypes || []);
    } catch (err) {
      toast.error("Deletion Failure", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (type) => {
    setEditingLeaveTypeId(type.id);
    setNewLeaveTypeName(type.name);
    setNewLeaveTypeCode(type.code);
    setNewLeaveTypeDays(type.default_days || 0);
    setAddLeaveTypeModal(true);
  };

  const closeLeaveTypeModal = () => {
    setAddLeaveTypeModal(false);
    setEditingLeaveTypeId(null);
    setNewLeaveTypeName("");
    setNewLeaveTypeCode("");
    setNewLeaveTypeDays(0);
  };

  const handleApproveLeave = async (leaveId, type, commentText) => {
    if (!commentText.trim()) {
      toast.warning("Comment Mandatory", "Please write down explicit review verification details.");
      return;
    }
    const data = { status: type, leave_id: leaveId, comment: commentText, is_half_day: isHalfDay, half_day_period: isHalfDay ? halfDayPeriod : null };
    try {
      setActionLoading(true);
      const res = await fetch(`${BACKEND_URL}/api/leave-requests/${leaveId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      const results = await res.json();
      if (!res.ok) throw new Error(results.error || "Workflow processing rejected.");

      toast.success("Status Updated", `Application status modified to ${type}.`);
      setModalOpen(false);
      setComment("");
      setIsHalfDay(false);
      setHalfDayPeriod("");
      
      const leaveRequestsData = await fetchLeaveRequests(token);
      setLeaveRequests(leaveRequestsData.data || leaveRequestsData || []);
    } catch (err) {
      toast.error("Error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredLeaveRequests = (Array.isArray(leaveRequests) ? leaveRequests : [])
    .filter((leave) => {
      const name = leave.username || leave.employee_name || `${leave.employee?.first_name || ""} ${leave.employee?.last_name || ""}`;
      return (
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.leave_type_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .filter((leave) => (isCompany ? leave.status === "Admin Approved" : true));

  const totalPages = Math.ceil(filteredLeaveRequests.length / employeesPerPage);
  const currentLeaveRequests = filteredLeaveRequests.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  const renderStatusBadge = (status) => {
    const defaultClasses = "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap";
    switch (status) {
      case "Admin Approved":
        return (
          <span className={`${defaultClasses} bg-emerald-50 text-emerald-700 border-emerald-200/60`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Approved
          </span>
        );
      case "HR Approved":
        return (
          <span className={`${defaultClasses} bg-cyan-50 text-cyan-700 border-cyan-200/60`}>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> Forwarded
          </span>
        );
      case "Admin Rejected":
      case "HR Rejected":
        return (
          <span className={`${defaultClasses} bg-rose-50 text-rose-600 border-rose-200/60`}>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Rejected
          </span>
        );
      default:
        return (
          <span className={`${defaultClasses} bg-amber-50 text-amber-700 border-amber-200/60`}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Pending
          </span>
        );
    }
  };

  if (!dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-2 bg-slate-50">
        <Loader2 size={24} className="animate-spin text-blue-600" />
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loading Records...</p>
      </div>
    );
  }

  const tableHeaderStyle = "px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap";

  return (
    <div className="flex h-screen bg-slate-50 select-none overflow-hidden">
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header title={<span className="text-base font-black tracking-tight text-blue-600">✦ {HeaderTitle}</span>} />

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Control Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Leave <span className="text-blue-600">Requests Dashboard</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Review and process absolute company policy metrics inside structured data sets.
              </p>
            </div>
            <div className="flex gap-3 items-center w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search indices via query string..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-medium outline-none transition-all placeholder-slate-400 focus:border-blue-500 focus:bg-white"
                />
              </div>
              {(roleId === 1 || roleId === 2 || isCompany) && (
                <button
                  type="button"
                  onClick={() => setAddLeaveTypeModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 h-9 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition whitespace-nowrap"
                >
                  <Plus size={13} strokeWidth={2.5} />
                  Add Leave Type
                </button>
              )}
            </div>
          </div>

          {/* Table SECTION 1: Leave Configurations */}
          {isCompany && (
            <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm animate-in fade-in duration-250">
              <div className="px-5 py-4 border-b border-slate-100/80 bg-slate-50/50 flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                  <Layers size={14} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Configured Policy Leave Types</h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">System registered active balance blueprints available for applications</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {["System ID", "Category Classification Name", "Code Tag Token", "Default Budget Days", "Action Engine"].map((col) => (
                        <th key={col} className={tableHeaderStyle}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leaveTypes.length > 0 ? (
                      leaveTypes.map((type) => (
                        <tr key={type.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/40 transition">
                          <td className="px-4 py-3 text-xs font-bold text-slate-400">#{String(type.id).padStart(2, "0")}</td>
                          <td className="px-4 py-3 text-xs font-bold text-slate-800">{type.name}</td>
                          <td className="px-4 py-3 text-xs">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200/50">
                              {type.code}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs font-bold text-slate-500">{type.default_days} Days</td>
                          <td className="px-4 py-3 text-xs whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(type)}
                                className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-500 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition shadow-2xs"
                                title="Edit Configuration Properties"
                              >
                                <Pencil size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLeaveType(type.id, type.name)}
                                className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-500 hover:text-rose-600 hover:border-rose-200 flex items-center justify-center transition shadow-2xs"
                                title="Purge Record Permanently"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-xs font-medium text-slate-400">
                          No distinct configuration category profiles found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Table SECTION 2: Dynamic Employee Applications Stream */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {["Sr No.", "Name", "Leave Type", "From", "To", "Reason", "Documents", "Comments", "Status", "Actions"].map((col) => (
                      <th key={col} className={tableHeaderStyle}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentLeaveRequests.length > 0 ? (
                    currentLeaveRequests.map((leave, index) => (
                      <tr key={leave.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 text-xs font-bold text-slate-400">
                          {String((currentPage - 1) * employeesPerPage + index + 1).padStart(2, "0")}
                        </td>
                        <td className="px-4 py-3 text-xs font-bold text-slate-800 whitespace-nowrap">{leave.username}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 whitespace-nowrap">
                            {leave.leave_type_name || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{leave.from_date}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{leave.to_date || "—"}</td>
                        <td className="px-4 py-3 text-xs text-slate-400 max-w-[160px] truncate" title={leave.reason}>{leave.reason}</td>
                        <td className="px-4 py-3">
                          <FileUpload
                            isView={true}
                            isCombine={false}
                            initialFiles={leave.leave_document ? [`${BACKEND_URL}/${leave.leave_document}`] : []}
                            accept=".jpg,.jpeg,.png,.pdf"
                            onFilesSelected={() => {}}
                            onDeletedFiles={() => {}}
                          />
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px] truncate" title={leave.comment}>{leave.comment || "—"}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{renderStatusBadge(leave.status)}</td>
                        <td className="px-4 py-3">
                          {Number(roleId) === Number(leave.employee__role_id) ? (
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded italic">Self Locked</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLeave(leave);
                                setModalOpen(true);
                                setComment("");
                                setIsHalfDay(false);
                                setHalfDayPeriod("");
                              }}
                              className="bg-slate-50 border border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-600 font-bold px-3 py-1.5 rounded-lg text-xs transition shadow-2xs"
                            >
                              Take Action
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center text-xs font-bold text-slate-400">
                        No active employee leave requests registered inside logs system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Pagination Deck */}
          {filteredLeaveRequests.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
              <span className="text-xs font-medium text-slate-400">
                Showing <span className="text-slate-700 font-bold">{currentLeaveRequests.length}</span> of{" "}
                <span className="text-slate-700 font-bold">{filteredLeaveRequests.length}</span> entries cataloged
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    type="button"
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-8 h-8 rounded-lg border text-xs font-bold transition ${
                      currentPage === i + 1
                        ? "bg-blue-600 border-blue-700 text-white shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-500 hover:text-blue-600"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Leave Type Modal Component Markup */}
      {addLeaveTypeModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4 animate-in scale-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                  {editingLeaveTypeId ? "Update Leave Policy" : "Add New Leave Policy"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Configure systemic absence parameter constants</p>
              </div>
              <button
                type="button"
                onClick={closeLeaveTypeModal}
                className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-700 transition"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Leave Type Designation *</label>
                <input
                  type="text"
                  placeholder="e.g., Earned Sick Leave"
                  value={newLeaveTypeName}
                  onChange={(e) => setNewLeaveTypeName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Leave Type Short Code *</label>
                <input
                  type="text"
                  placeholder="e.g., ESL"
                  value={newLeaveTypeCode}
                  onChange={(e) => setNewLeaveTypeCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Default Annual Budget Days</label>
                <input
                  type="number"
                  placeholder="e.g., 14"
                  value={newLeaveTypeDays}
                  onChange={(e) => setNewLeaveTypeDays(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeLeaveTypeModal}
                className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveLeaveType}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5"
              >
                {actionLoading && <Loader2 size={12} className="animate-spin" />}
                {editingLeaveTypeId ? "Save Updates" : "Create Type"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Processing Modal Markup */}
      {modalOpen && selectedLeave && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Evaluate Application Request</h3>
                <p className="text-xs text-slate-400 mt-0.5">Determine workflow status outcomes</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-700 transition"
              >
                <X size={14} />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider w-24">Applicant</span>
                <span className="text-xs font-bold text-slate-800">
                  {selectedLeave.username || `${selectedLeave.employee?.first_name} ${selectedLeave.employee?.last_name}`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider w-24">Leave Blueprints</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                  {selectedLeave.leave_type_name}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider w-24 mt-0.5">Stated Reason</span>
                <span className="text-xs font-medium text-slate-600 flex-1">{selectedLeave.reason}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isHalfDay}
                  onChange={(e) => { setIsHalfDay(e.target.checked); if (!e.target.checked) setHalfDayPeriod(""); }}
                  className="w-4 h-4 accent-blue-600 rounded border-slate-300"
                />
                <span className="text-xs font-bold text-slate-700">Flag Allocation as Half-Day Absence Block</span>
              </label>
              {isHalfDay && (
                <div className="mt-3 animate-in fade-in slide-in-from-top-1 duration-100">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Select Targeted Shift Block *</label>
                  <select
                    value={halfDayPeriod}
                    onChange={(e) => setHalfDayPeriod(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-700 outline-none"
                  >
                    <option value="">-- Choose Shift Shift Target --</option>
                    <option value="first_half">First Core Segment (Morning)</option>
                    <option value="second_half">Second Core Segment (Afternoon)</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Review Verdict Comments *</label>
              <textarea
                rows={3}
                placeholder="Submit mandatory assessment criteria records..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-medium text-slate-800 outline-none focus:border-blue-500/50 focus:bg-white resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApproveLeave(selectedLeave.id, roleId === 2 ? "HR Rejected" : "Admin Rejected", comment)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-100 transition flex items-center gap-1.5"
              >
                <Ban size={12} strokeWidth={2.5} />
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleApproveLeave(selectedLeave.id, roleId === 2 ? "HR Approved" : "Admin Approved", comment)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold border border-blue-700 transition flex items-center gap-1.5"
              >
                <Check size={12} strokeWidth={2.5} />
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveTable;