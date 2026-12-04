// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { Pencil, Eye, Power, Search, Download, UserPlus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2"; // 1. Imported SweetAlert2
import { toast } from "@/shared/components/feedback/Toast";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader } from "@/shared/components/ui";
import { fetchDashboard } from "@/shared/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Pagination from "@/shared/components/data/Pagination";

import { BACKEND_URL } from "@/config";

const ITEMS_PER_PAGE = 5;

const initialsOf = (name = "") =>
  name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

// ── Component ──────────────────────────────────────────────────────────────────
const EmployeeTable = () => {
  const token    = localStorage.getItem("token");
  const roleId   = parseInt(localStorage.getItem("role_id"));

  const [employees,     setEmployees]     = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [currentPage,   setCurrentPage]   = useState(1);
  const [search,        setSearch]        = useState("");
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState<any>(null);

  // ── Fetch helpers ────────────────────────────────────────────────────────────
  const fetchDashboardInfo = async () => {
    try {
      const dashboard = await fetchDashboard(token);
      setDashboardData(dashboard);
    } catch {
      localStorage.removeItem("token");
      sessionStorage.clear();
    }
  };

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/employees/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (Array.isArray(data)) setEmployees(data);
      else throw new Error("Unexpected response format");
    } catch (err) {
      setError("Failed to fetch employees. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Toggle status with SweetAlert2 ───────────────────────────────────────────
  const toggleEmployeeStatus = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    const action = newStatus ? "Activate" : "Deactivate";
    
    // Custom styled configuration for a premium dashboard feel
    const result = await Swal.fire({
      title: `${action} employee?`,
      html: `<p class="text-sm text-ink-500">Are you sure you want to change this employee's access status to <strong>${action.toLowerCase()}d</strong>?</p>`,
      icon: "warning",
      iconColor: newStatus ? "#10b981" : "#f59e0b",
      showCancelButton: true,
      confirmButtonText: `Yes, ${action}`,
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: {
        popup: "rounded-2xl border border-ink-100 shadow-xl",
        confirmButton: `px-4 py-2 rounded-xl text-xs font-bold text-white transition-all ${
          newStatus ? "bg-emerald-600 hover:bg-emerald-500" : "bg-amber-500 hover:bg-amber-400"
        }`,
        cancelButton: "px-4 py-2 rounded-xl text-xs font-semibold bg-ink-100 text-ink-500 hover:bg-ink-200 ml-2"
      },
      buttonsStyling: false
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${BACKEND_URL}/api/employees/${id}/`, {
        method:  "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body:    JSON.stringify({ active: newStatus }),
      });
      if (res.ok) {
        fetchEmployees();
        toast.success("Success", `Employee has been ${action.toLowerCase()}d.`);
      } else throw new Error();
    } catch {
      toast.error("Error", "Failed to update employee status.");
    }
  };

  // ── Pagination slice ─────────────────────────────────────────────────────────
  const q = search.trim().toLowerCase();
  const filtered = q
    ? employees.filter((e) =>
        [e.username, e.company_name, e.company_email, e.personal_email, e.contact_number, e.role_name]
          .some((v) => String(v ?? "").toLowerCase().includes(q)))
    : employees;
  const totalPages       = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex       = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEmployees = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // ── PDF export ───────────────────────────────────────────────────────────────
  const logoPath = dashboardData?.company_logo;
  const logoUrl  = logoPath
    ? `${BACKEND_URL}/${logoPath.startsWith("media/") ? "" : "media/"}${logoPath}`
    : null;

  const getBase64ImageFromURL = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width  = img.width;
        canvas.height = img.height;
        canvas.getContext("2d").drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = reject;
      img.src = url;
    });

  const downloadEmployeePDF = async () => {
    const doc       = new jsPDF("landscape");
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageH     = doc.internal.pageSize.getHeight();
    try {
      if (logoUrl) {
        const b64 = await getBase64ImageFromURL(logoUrl);
        doc.addImage(b64, "PNG", 15, 10, 30, 15);
      }
    } catch {}
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(dashboardData?.company ?? "", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(14);
    doc.text("Employee Report", pageWidth / 2, 30, { align: "center" });
    doc.setLineWidth(0.5);
    doc.setDrawColor(0, 123, 255);
    doc.line(10, 35, pageWidth - 10, 35);
    autoTable(doc, {
      startY: 40,
      head: [["Sr No.", "Name", "Company", "Company Email", "Personal Email", "Phone", "Role", "DOB", "Gender"]],
      body: employees.map((emp, i) => [
        i + 1, emp.username, emp.company_name, emp.company_email,
        emp.personal_email, emp.contact_number, emp.role_name,
        emp.date_of_birth, emp.gender,
      ]),
      styles:      { fontSize: 10, cellPadding: 5 },
      headStyles:  { fillColor: [13, 148, 136], textColor: 255, fontStyle: "bold", halign: "center" },
      alternateRowStyles: { fillColor: [240, 253, 250] },
    });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Generated: " + new Date().toLocaleDateString(), 15, pageH - 10);
    doc.save("employee_report.pdf");
  };

  useEffect(() => {
    if (!token) return;
    fetchEmployees();
    fetchDashboardInfo();
  }, []);

  return (
    <AppShell title="Employees">
      <PageHeader
        eyebrow="People"
        title="Employees"
        description="Manage and monitor all employee records."
        actions={
          <>
            <button onClick={downloadEmployeePDF} className="btn-secondary">
              <Download size={15} /> Export PDF
            </button>
            {roleId !== 2 && (
              <Link to="/add-employees" className="btn-primary">
                <UserPlus size={15} /> Add employee
              </Link>
            )}
          </>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>
      )}

      <Card
        title="All employees"
        description={`${filtered.length} ${filtered.length === 1 ? "record" : "records"}`}
        bodyClassName="p-0"
        actions={
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search employees…"
              className="form-input w-56 !py-2 pl-9"
            />
          </div>
        }
      >
        {loading ? (
          <PageLoader label="Loading employees…" />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No employee records found" description={search ? "Try a different search term." : "Add your first employee to get started."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>DOB</th>
                  <th>Gender</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentEmployees.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                          {initialsOf(row.username)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-900">{row.username}</p>
                          <p className="truncate text-xs text-ink-500">{row.company_email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{row.company_name}</td>
                    <td>
                      <p>{row.contact_number}</p>
                      <p className="text-xs text-ink-500">{row.personal_email}</p>
                    </td>
                    <td><span className="badge-brand">{row.role_name}</span></td>
                    <td className="whitespace-nowrap">{row.date_of_birth}</td>
                    <td>{row.gender}</td>
                    <td>
                      {roleId === 2 ? (
                        <span className={row.active ? "badge-green" : "badge-red"}>{row.active ? "Active" : "Inactive"}</span>
                      ) : (
                        <button type="button" onClick={() => toggleEmployeeStatus(row.id, row.active)} title="Toggle status">
                          <span className={row.active ? "badge-green" : "badge-red"}>{row.active ? "Active" : "Inactive"}</span>
                        </button>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Link to={`/employee-views/${row.id}`} className="btn-icon" title="View"><Eye size={15} /></Link>
                        {roleId !== 2 && (
                          <>
                            <Link to={`/employee-form/${row.id}`} className="btn-icon" title="Edit"><Pencil size={15} /></Link>
                            <button type="button" onClick={() => toggleEmployeeStatus(row.id, row.active)} className="btn-icon" title="Toggle status"><Power size={15} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        itemsPerPage={ITEMS_PER_PAGE}
        visibleCount={currentEmployees.length}
        onPageChange={setCurrentPage}
      />
    </AppShell>
  );
};

export default EmployeeTable;
