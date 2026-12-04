import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Pencil, Trash2 } from "lucide-react";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons";
import { fetchDashboardLink, fetchDashboard, fetchRoles } from "@/shared/api";
import Sidebar from "@/shared/layouts/Sidebar";
import Swal from "sweetalert2";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";

import { BACKEND_URL } from "@/config";

const Role = () => {
  const [formData, setFormData] = useState({ role_name: "" });
  const [roles, setRoles] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<any>(null);

  const rolePerPage = 5;
  const HeaderTitle = "Manage Roles";
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (/^[a-zA-Z0-9\s]*$/.test(value)) {
      setFormData({ ...formData, [name]: value });
      setError(null);
    } else {
      setError("Only alphabet characters (A-Z, a-z, 0-9) are allowed.");
    }
  };

  const fetchDashboardInfo = async () => {
    try {
      const links = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const userRoles = await fetchRoles(token);
      setRoles(userRoles);
      setQuickLinks(links);
      setDashboardData(dashboard);
    } catch (err) {
      console.error("Failed to load dashboard data");
    }
  };

  useEffect(() => {
    fetchDashboardInfo();
  }, []);

  const currentRole = roles.slice(
    (currentPage - 1) * rolePerPage,
    currentPage * rolePerPage
  );
  const totalPages = Math.ceil(roles.length / rolePerPage);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isSuperUser) {
      setError("You do not have permission to perform this action.");
      return;
    }

    if (!formData.role_name.trim()) {
      setError("Role name is required.");
      return;
    }

    try {
      const url = isEditMode
        ? `${BACKEND_URL}/api/roles/${editingRoleId}/`
        : `${BACKEND_URL}/api/roles/`;
      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setFormData({ role_name: "" });
        setShowModal(false);
        setIsEditMode(false);
        setEditingRoleId(null);
        fetchDashboardInfo();
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    }
  };

  const handleEditClick = (role) => {
    setFormData({ role_name: role.role_name });
    setEditingRoleId(role.id);
    setIsEditMode(true);
    setShowModal(true);
  };

  const deleteRole = async (id) => {
    if (!isSuperUser) {
      Swal.fire("Permission Denied", "You are not authorized to delete roles.", "error");
      return;
    }

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This will delete the role permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/roles/${id}/`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          fetchDashboardInfo();
          Swal.fire("Deleted!", "The role has been deleted.", "success");
        } else {
          throw new Error("Failed to delete");
        }
      } catch (err) {
        console.error("Delete error:", err);
        Swal.fire("Error!", "Failed to delete the role.", "error");
      }
    }
  };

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

        <div className="flex-1 overflow-y-auto p-6">
          {/* Top Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 mb-5 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Role <span className="text-blue-600">Management</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Define and manage system roles and permissions
              </p>
            </div>
            {isSuperUser && (
              <button
                onClick={() => {
                  setShowModal(true);
                  setIsEditMode(false);
                  setFormData({ role_name: "" });
                  setError(null);
                }}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faUserPlus} />
                Add New Role
              </button>
            )}
          </div>

          {/* Table */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm mb-4">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="relative w-10 h-10 mx-auto mb-3">
                    <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
                    <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Loading roles...
                  </p>
                </div>
              ) : (
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {["Sr no.", "Role Name", "Actions"].map((col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentRole.length > 0 ? (
                      currentRole.map((role, index) => (
                        <tr
                          key={role.id}
                          className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
                        >
                          <td className="px-4 py-3 text-xs font-bold text-slate-400">
                            {String((currentPage - 1) * rolePerPage + index + 1).padStart(2, "0")}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                              {role.role_name}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {isSuperUser ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleEditClick(role)}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
                                  title="Edit"
                                >
                                  <Pencil size={13} />
                                </button>
                                <button
                                  onClick={() => deleteRole(role.id)}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-400 hover:text-red-600 transition"
                                  title="Delete"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 italic">Restricted</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-12 text-center text-xs font-semibold text-slate-400">
                          No roles found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Pagination */}
          {!loading && roles.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
              <span className="text-xs font-medium text-slate-400">
                Showing <span className="text-slate-700 font-bold">{currentRole.length}</span> of{" "}
                <span className="text-slate-700 font-bold">{roles.length}</span> entries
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

      {/* Add / Edit Role Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-7 w-full max-w-md space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">
                  {isEditMode ? "Update Role" : "Add New Role"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isEditMode ? "Modify the existing role name" : "Define a new system role"}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Role Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="role_name"
                  value={formData.role_name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. HR Manager"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
                {error && (
                  <p className="text-red-500 text-[10px] mt-1.5 font-medium">{error}</p>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
                >
                  {isEditMode ? "Update Role" : "Add Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Role;