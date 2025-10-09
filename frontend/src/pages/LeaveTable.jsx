import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Header from "../components/header/Header";
import { fetchDashboardLink, fetchDashboard } from "../utils/api";
import Sidebar from "../components/sidebar/Sidebar";
import CompanyLogo from "../components/CompanyLogo";
import FileUpload from "../components/File/FileUpload";
import { fetchLeaveTypes, fetchLeaveRequests } from "../utils/api";

const LeaveTable = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 5;
  const [quickLinks, setQuickLinks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal states
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [addLeaveTypeModal, setAddLeaveTypeModal] = useState(false);
  const [newLeaveTypeName, setNewLeaveTypeName] = useState("");
  const [newLeaveTypeCode, setNewLeaveTypeCode] = useState("");
  const [newLeaveTypeDays, setNewLeaveTypeDays] = useState(0);
  const [comment, setComment] = useState("");
  
  // Half-day states
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [halfDayPeriod, setHalfDayPeriod] = useState("");

  const HeaderTitle = "Employee Leave Requests";
  const token = localStorage.getItem("token");
  const roleId = Number(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";

  // Fetch dashboard, links, leave types, and leave requests
  const fetchLinksAndData = async () => {
    try {
      const links = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const leaveTypesData = await fetchLeaveTypes(token);
      const leaveRequestsData = await fetchLeaveRequests(token);
      setLeaveRequests(leaveRequestsData || []);
      setQuickLinks(links);
      setDashboardData(dashboard);
      setLeaveTypes(leaveTypesData);
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
      localStorage.removeItem("token");
      sessionStorage.clear();
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchLinksAndData();
  }, []);

  // Add new leave type
  const handleAddLeaveType = async () => {
    if (!newLeaveTypeName.trim() || !newLeaveTypeCode.trim()) {
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: "Please fill all required fields",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/api/leave-types/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newLeaveTypeName,
          code: newLeaveTypeCode,
          default_days: newLeaveTypeDays,
        }),
      });

      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to add leave type");

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Leave type added successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      const updatedLeaveTypes = await fetchLeaveTypes(token);
      setLeaveTypes(updatedLeaveTypes);

      setAddLeaveTypeModal(false);
      setNewLeaveTypeName("");
      setNewLeaveTypeCode("");
      setNewLeaveTypeDays(0);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message,
        confirmButtonColor: "#3b82f6",
      });
    }
  };

  const handleApproveLeave = async (leaveId, type, commentText) => {
    if (!commentText.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Comment Required",
        text: "Please provide a comment before taking action",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    const data = {
      status: type,
      leave_id: leaveId,
      comment: commentText,
      is_half_day: isHalfDay,
      half_day_period: isHalfDay ? halfDayPeriod : null,
    };

    try {
      const res = await fetch(
        `http://localhost:8000/api/leave-requests/${leaveId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        }
      );

      const results = await res.json();
      if (res.ok) {
        Swal.fire({
          toast: true,
          icon: "success",
          title: "Status Updated Successfully",
          timer: 1500,
          position: "top-end",
          showConfirmButton: false,
        });

        setModalOpen(false);
        setComment("");
        setIsHalfDay(false);
        setHalfDayPeriod("");

        setTimeout(() => {
          window.location.reload();
        }, 1800);
      } else {
        throw new Error(results.error || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message,
        confirmButtonColor: "#3b82f6",
      });
    }
  };

  // Filter leave requests based on search and role
  const filteredLeaveRequests = (
    Array.isArray(leaveRequests) ? leaveRequests : []
  )
    .filter((leave) => {
      const name =
        leave.employee_name ||
        `${leave.employee?.first_name || ""} ${leave.employee?.last_name || ""}`;
      return (
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.leave_type?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .filter((leave) => (isCompany ? leave.status === "Admin Approved" : true));

  const totalPages = Math.ceil(filteredLeaveRequests.length / employeesPerPage);
  const currentLeaveRequests = filteredLeaveRequests.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  // Render status badge
  const renderStatusBadge = (status) => {
    const base = "px-4 py-1.5 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide";
    switch (status) {
      case "Admin Approved":
        return (
          <span className={`${base} bg-gradient-to-r from-green-500 to-green-600 text-white`}>
            ✓ Approved
          </span>
        );
      case "HR Approved":
        return (
          <span className={`${base} bg-gradient-to-r from-blue-500 to-blue-600 text-white`}>
            → Forwarded
          </span>
        );
      case "Admin Rejected":
      case "HR Rejected":
        return (
          <span className={`${base} bg-gradient-to-r from-red-500 to-red-600 text-white`}>
            ✕ Rejected
          </span>
        );
      default:
        return (
          <span className={`${base} bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 animate-pulse`}>
            ⏱ Pending
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Sidebar */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col shadow-2xl">
        {dashboardData && <CompanyLogo logoPath={dashboardData.company_logo} />}
        <Sidebar quickLinks={quickLinks} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-y-auto">
      <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
              ✦ {HeaderTitle} ✦
              </span>
            
            </div>
          }
        />

        {/* Search & Add leave type */}
        <div className="mx-4 bg-[#2b4d76] text-white px-6 py-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 rounded-xl mt-6 mb-0 shadow-lg">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            📋 Leave <span className="font-extrabold">Requests</span>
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
            {(roleId === 1 || roleId === 2 || isCompany) && (
              <button
                onClick={() => setAddLeaveTypeModal(true)}
                className="bg-blue-700 px-4 py-2.5 rounded-lg text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap"
              >
                + Add Leave Type
              </button>
            )}
          </div>
        </div>

        {/* Leave Table */}
        <div className="overflow-x-auto p-4">
          <div className="bg-white rounded-b-xl shadow-xl overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800">
                <tr>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Sr No.</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Name</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Leave Type</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">From</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">To</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Reason</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Documents</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Comments</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Status</th>
                  <th className="p-4 border-b-2 border-gray-300 text-left font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentLeaveRequests.map((leave, index) => (
                  <tr
                    key={leave.id}
                    className="border-b hover:bg-blue-50 even:bg-gray-50 transition-all duration-150"
                  >
                    <td className="p-4 border-r">{(currentPage - 1) * employeesPerPage + index + 1}</td>
                    <td className="p-4 border-r font-medium text-gray-800">{leave.username}</td>
                    <td className="p-4 border-r">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold text-nowrap">
                        {leave.leave_type_name || "—"}
                      </span>
                    </td>
                    <td className="p-4 border-r">{leave.from_date}</td>
                    <td className="p-4 border-r">{leave.to_date || "—"}</td>
                    <td className="p-4 border-r max-w-xs truncate" title={leave.reason}>
                      {leave.reason}
                    </td>
                    <td className="p-4 border-r">
                      <FileUpload
                        isView={true}
                        isCombine={false}
                        initialFiles={
                          leave.leave_document
                            ? [`http://localhost:8000/${leave.leave_document}`]
                            : []
                        }
                        accept=".jpg,.jpeg,.png,.pdf"
                        onFilesSelected={() => {}}
                        onDeletedFiles={() => {}}
                      />
                    </td>
                    <td className="p-4 border-r max-w-xs truncate" title={leave.comment}>
                      {leave.comment || "—"}
                    </td>
                    <td className="p-4 border-r text-nowrap">{renderStatusBadge(leave.status)}</td>
                    <td className="p-4">
                      {Number(roleId) === Number(leave.employee__role_id) ? (
                        <span className="text-sm text-gray-400 italic">No Actions</span>
                      ) : (
                        <button
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                          onClick={() => {
                            setSelectedLeave(leave);
                            setModalOpen(true);
                            setComment("");
                            setIsHalfDay(false);
                            setHalfDayPeriod("");
                          }}
                        >
                          Take Action
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-white mx-4 mb-4 rounded-xl shadow-lg text-sm gap-3">
          <span className="text-gray-700 font-medium">
            Showing <span className="font-bold text-blue-600">{currentLeaveRequests.length}</span> out of{" "}
            <span className="font-bold text-blue-600">{filteredLeaveRequests.length}</span> entries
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
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg bg-white border-2 border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
            >
              Next
            </button>
          </div>
        </div>

        {/* Add Leave Type Modal */}
        {addLeaveTypeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative space-y-5 animate-fade-in">
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  ➕ Add Leave Type
                </h3>
                <button
                  onClick={() => setAddLeaveTypeModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Leave Type Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Sick Leave"
                    value={newLeaveTypeName}
                    onChange={(e) => setNewLeaveTypeName(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Leave Type Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., SL"
                    value={newLeaveTypeCode}
                    onChange={(e) => setNewLeaveTypeCode(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Default Days
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 10"
                    value={newLeaveTypeDays}
                    onChange={(e) => setNewLeaveTypeDays(Number(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setAddLeaveTypeModal(false)}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddLeaveType}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Add Leave Type
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal for Approval/Rejection */}
        {modalOpen && selectedLeave && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg relative space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  🔔 Leave Action Required
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl space-y-3 border border-blue-200">
                <div className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold min-w-[100px]">Name:</span>
                  <span className="text-gray-800 font-semibold">
                    {selectedLeave.username ||
                      `${selectedLeave.employee?.first_name} ${selectedLeave.employee?.last_name}`}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold min-w-[100px]">Leave Type:</span>
                  <span className="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {selectedLeave.leave_type_name}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold min-w-[100px]">Reason:</span>
                  <span className="text-gray-700">{selectedLeave.reason}</span>
                </div>
              </div>

              {/* Half Day Toggle */}
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isHalfDay}
                    onChange={(e) => {
                      setIsHalfDay(e.target.checked);
                      if (!e.target.checked) setHalfDayPeriod("");
                    }}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">
                    Mark as Half Day Leave
                  </span>
                </label>

                {isHalfDay && (
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Select Half Day Period <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={halfDayPeriod}
                      onChange={(e) => setHalfDayPeriod(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 bg-white transition-all"
                    >
                      <option value="">-- Select Period --</option>
                      <option value="first_half">🌅 First Half (Morning)</option>
                      <option value="second_half">🌆 Second Half (Afternoon)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Comments Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Comments <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-800 transition-all"
                  placeholder="Please provide your comments..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    handleApproveLeave(
                      selectedLeave.id,
                      roleId === 2 ? "HR Rejected" : "Admin Rejected",
                      comment
                    )
                  }
                  className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  ✕ Reject
                </button>
                <button
                  onClick={() =>
                    handleApproveLeave(
                      selectedLeave.id,
                      roleId === 2 ? "HR Approved" : "Admin Approved",
                      comment
                    )
                  }
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  ✓ Approve
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveTable;