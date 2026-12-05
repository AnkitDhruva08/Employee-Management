"use client";
import React, { useEffect, useState } from "react";
import { Search, Plus, Check, Ban, ChevronLeft, ChevronRight, Loader2, Layers, Pencil, Trash2, Inbox } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader, Modal, Field } from "@/shared/components/ui";
import FileUpload from "@/shared/components/files/FileUpload";
import { fetchDashboard, fetchLeaveTypes, fetchLeaveRequests } from "@/shared/api";
import { toast } from "@/shared/components/feedback/Toast";

import { BACKEND_URL } from "@/config";

const LeaveTable = () => {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 5;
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

  const token = localStorage.getItem("token");
  const roleId = Number(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";

  const fetchLinksAndData = async () => {
    try {
      const dashboard = await fetchDashboard(token);
      const leaveTypesData = await fetchLeaveTypes(token);
      const leaveRequestsData = await fetchLeaveRequests(token);
      console.log("Fetched Leave Requests Data:", leaveRequestsData);
      
      setLeaveRequests(leaveRequestsData.data || leaveRequestsData || []);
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
    switch (status) {
      case "Admin Approved":
        return <span className="badge-green">Approved</span>;
      case "HR Approved":
        return <span className="badge-aqua">Forwarded</span>;
      case "Admin Rejected":
      case "HR Rejected":
        return <span className="badge-red">Rejected</span>;
      default:
        return <span className="badge-amber">Pending</span>;
    }
  };

  if (!dashboardData) {
    return (
      <AppShell title="Leave requests">
        <PageLoader label="Loading records…" />
      </AppShell>
    );
  }

  return (
    <AppShell title="Leave requests">
      <PageHeader
        eyebrow="People"
        title="Leave requests"
        description="Review and approve time off for your team."
        actions={
          <>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder="Search by name or leave type..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="form-input w-64 !pl-9"
              />
            </div>
            {(roleId === 1 || roleId === 2 || isCompany) && (
              <button type="button" onClick={() => setAddLeaveTypeModal(true)} className="btn-primary">
                <Plus size={16} />
                Add leave type
              </button>
            )}
          </>
        }
      />

      <div className="space-y-6">
        {/* Leave configurations */}
        {isCompany && (
          <Card
            title="Configured leave types"
            description="Active leave policies available for applications"
            bodyClassName="p-0"
          >
            {leaveTypes.length === 0 ? (
              <EmptyState icon={Layers} title="No leave types configured" description="Add a leave type to get started." />
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      {["ID", "Name", "Code", "Default days", "Actions"].map((col) => (
                        <th key={col} className="whitespace-nowrap">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leaveTypes.map((type) => (
                      <tr key={type.id}>
                        <td className="text-xs font-semibold text-ink-400">#{String(type.id).padStart(2, "0")}</td>
                        <td className="font-semibold text-ink-900">{type.name}</td>
                        <td>
                          <span className="badge-slate">{type.code}</span>
                        </td>
                        <td>{type.default_days} days</td>
                        <td className="whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => openEditModal(type)} className="btn-icon" title="Edit">
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLeaveType(type.id, type.name)}
                              className="btn-icon hover:!bg-red-50 hover:!text-red-600"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* Employee applications */}
        <Card title="Employee applications" bodyClassName="p-0">
          {currentLeaveRequests.length === 0 ? (
            <EmptyState icon={Inbox} title="No leave requests" description="Employee leave applications will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    {["Sr no.", "Name", "Leave type", "From", "To", "Reason", "Documents", "Comments", "Status", "Actions"].map((col) => (
                      <th key={col} className="whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentLeaveRequests.map((leave, index) => (
                    <tr key={leave.id}>
                      <td className="text-xs font-semibold text-ink-400">
                        {String((currentPage - 1) * employeesPerPage + index + 1).padStart(2, "0")}
                      </td>
                      <td className="whitespace-nowrap font-medium text-ink-900">{leave.username}</td>
                      <td>
                        <span className="badge-brand">{leave.leave_type_name || "—"}</span>
                      </td>
                      <td className="whitespace-nowrap">{leave.from_date}</td>
                      <td className="whitespace-nowrap">{leave.to_date || "—"}</td>
                      <td className="max-w-[160px] truncate" title={leave.reason}>{leave.reason}</td>
                      <td>
                        <FileUpload
                          isView={true}
                          isCombine={false}
                          initialFiles={leave.leave_document ? [`${BACKEND_URL}/${leave.leave_document}`] : []}
                          accept=".jpg,.jpeg,.png,.pdf"
                          onFilesSelected={() => {}}
                          onDeletedFiles={() => {}}
                        />
                      </td>
                      <td className="max-w-[140px] truncate" title={leave.comment}>{leave.comment || "—"}</td>
                      <td className="whitespace-nowrap">{renderStatusBadge(leave.status)}</td>
                      <td>
                        {Number(roleId) === Number(leave.employee__role_id) ? (
                          <span className="badge-slate italic">Self locked</span>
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
                            className="btn-secondary btn-sm"
                          >
                            Take action
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Pagination */}
        {filteredLeaveRequests.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <span className="text-xs text-ink-500">
              Showing <span className="font-semibold text-ink-800">{currentLeaveRequests.length}</span> of{" "}
              <span className="font-semibold text-ink-800">{filteredLeaveRequests.length}</span> entries
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="btn-secondary btn-sm"
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`btn-sm ${currentPage === i + 1 ? "btn-primary" : "btn-secondary"}`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn-secondary btn-sm"
                aria-label="Next page"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / edit leave type modal */}
      {addLeaveTypeModal && (
        <Modal
          size="sm"
          title={editingLeaveTypeId ? "Update leave type" : "Add leave type"}
          onClose={closeLeaveTypeModal}
          footer={
            <>
              <button type="button" onClick={closeLeaveTypeModal} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleSaveLeaveType} disabled={actionLoading} className="btn-primary">
                {actionLoading && <Loader2 size={14} className="animate-spin" />}
                {editingLeaveTypeId ? "Save updates" : "Create type"}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Leave type name" required>
              <input
                type="text"
                placeholder="e.g., Earned Sick Leave"
                value={newLeaveTypeName}
                onChange={(e) => setNewLeaveTypeName(e.target.value)}
                className="form-input"
              />
            </Field>
            <Field label="Short code" required>
              <input
                type="text"
                placeholder="e.g., ESL"
                value={newLeaveTypeCode}
                onChange={(e) => setNewLeaveTypeCode(e.target.value)}
                className="form-input"
              />
            </Field>
            <Field label="Default annual days">
              <input
                type="number"
                placeholder="e.g., 14"
                value={newLeaveTypeDays}
                onChange={(e) => setNewLeaveTypeDays(Number(e.target.value))}
                className="form-input"
              />
            </Field>
          </div>
        </Modal>
      )}

      {/* Review modal */}
      {modalOpen && selectedLeave && (
        <Modal
          title="Review leave request"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApproveLeave(selectedLeave.id, roleId === 2 ? "HR Rejected" : "Admin Rejected", comment)}
                disabled={actionLoading}
                className="btn-danger"
              >
                <Ban size={14} />
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleApproveLeave(selectedLeave.id, roleId === 2 ? "HR Approved" : "Admin Approved", comment)}
                disabled={actionLoading}
                className="btn-primary"
              >
                <Check size={14} />
                Approve
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="space-y-2.5 rounded-xl border border-ink-100 bg-ink-50 p-4">
              <div className="flex items-center gap-3">
                <span className="w-24 text-xs font-semibold text-ink-500">Applicant</span>
                <span className="text-sm font-semibold text-ink-900">
                  {selectedLeave.username || `${selectedLeave.employee?.first_name} ${selectedLeave.employee?.last_name}`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-24 text-xs font-semibold text-ink-500">Leave type</span>
                <span className="badge-brand">{selectedLeave.leave_type_name}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-24 text-xs font-semibold text-ink-500">Reason</span>
                <span className="flex-1 text-sm text-ink-700">{selectedLeave.reason}</span>
              </div>
            </div>

            <div className="rounded-xl border border-ink-100 bg-ink-50 p-4">
              <label className="flex cursor-pointer select-none items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={isHalfDay}
                  onChange={(e) => { setIsHalfDay(e.target.checked); if (!e.target.checked) setHalfDayPeriod(""); }}
                  className="h-4 w-4"
                />
                <span className="text-sm font-medium text-ink-700">Count as a half-day absence</span>
              </label>
              {isHalfDay && (
                <div className="mt-3">
                  <Field label="Half-day period" required>
                    <select value={halfDayPeriod} onChange={(e) => setHalfDayPeriod(e.target.value)} className="form-input">
                      <option value="">-- Choose period --</option>
                      <option value="first_half">First half (Morning)</option>
                      <option value="second_half">Second half (Afternoon)</option>
                    </select>
                  </Field>
                </div>
              )}
            </div>

            <Field label="Review comments" required>
              <textarea
                rows={3}
                placeholder="Add your review comments..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="form-input resize-none"
              />
            </Field>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default LeaveTable;
