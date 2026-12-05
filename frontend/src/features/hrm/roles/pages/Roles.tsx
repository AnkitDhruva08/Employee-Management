import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader, Modal, Input } from "@/shared/components/ui";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Pencil, Trash2, ShieldCheck } from "lucide-react";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons";
import { fetchRoles } from "@/shared/api";
import Swal from "sweetalert2";

import { BACKEND_URL } from "@/config";

const Role = () => {
  const [formData, setFormData] = useState({ role_name: "" });
  const [roles, setRoles] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<any>(null);

  const rolePerPage = 5;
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
      const userRoles = await fetchRoles(token);
      setRoles(userRoles);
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
    <AppShell title="Manage roles">
      <PageHeader
        eyebrow="Administration"
        title="Role management"
        description="Define and manage system roles and permissions."
        actions={
          isSuperUser && (
            <button
              onClick={() => {
                setShowModal(true);
                setIsEditMode(false);
                setFormData({ role_name: "" });
                setError(null);
              }}
              className="btn-primary"
            >
              <FontAwesomeIcon icon={faUserPlus} />
              Add new role
            </button>
          )
        }
      />

      <Card bodyClassName="p-0">
        {loading ? (
          <PageLoader label="Loading roles…" />
        ) : roles.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No roles found" description="Roles you create will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  {["Sr no.", "Role name", "Actions"].map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentRole.map((role, index) => (
                  <tr key={role.id}>
                    <td className="text-xs font-semibold text-ink-400">
                      {String((currentPage - 1) * rolePerPage + index + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <span className="badge-brand">{role.role_name}</span>
                    </td>
                    <td>
                      {isSuperUser ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleEditClick(role)} className="btn-icon" title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => deleteRole(role.id)} className="btn-icon hover:!bg-red-50 hover:!text-red-600" title="Delete">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs italic text-ink-400">Restricted</span>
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
      {!loading && roles.length > 0 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="text-xs text-ink-500">
            Showing <span className="font-semibold text-ink-800">{currentRole.length}</span> of{" "}
            <span className="font-semibold text-ink-800">{roles.length}</span> entries
          </span>
          <div className="flex gap-1.5">
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="btn-secondary btn-sm">
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`btn-sm ${currentPage === i + 1 ? "btn-primary" : "btn-secondary"}`}
              >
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
        </div>
      )}

      {/* Add / Edit Role Modal */}
      {showModal && (
        <Modal
          size="sm"
          title={isEditMode ? "Update role" : "Add new role"}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" form="role-form" className="btn-primary">
                {isEditMode ? "Update role" : "Add role"}
              </button>
            </>
          }
        >
          <form id="role-form" onSubmit={handleSubmit}>
            <Input
              label="Role name"
              required
              type="text"
              name="role_name"
              value={formData.role_name}
              onChange={handleChange}
              placeholder="e.g. HR Manager"
              error={error}
            />
          </form>
        </Modal>
      )}
    </AppShell>
  );
};

export default Role;
