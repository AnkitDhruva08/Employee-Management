// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { Pencil, Eye, Power } from "lucide-react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2"; // 1. Imported SweetAlert2
import { toast } from "@/shared/components/feedback/Toast";
import Header from "@/shared/layouts/Header";
import { fetchDashboardLink, fetchDashboard } from "@/shared/api";
import Sidebar from "@/shared/layouts/Sidebar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Table from "@/shared/components/data/Table";           
import Pagination from "@/shared/components/data/Pagination";

import { BACKEND_URL } from "@/config";

const ITEMS_PER_PAGE = 5;

// ── Column definition ──────────────────────────────────────────────────────────
const columns = [
  { key: "username",       label: "Employee Name"}, 
  { key: "company_name",   label: "Company" },
  { key: "company_email",  label: "Company Email" },
  { key: "personal_email", label: "Personal Email" },
  { key: "contact_number", label: "Phone",           align: "center" },
  {
    key: "role_name",
    label: "Role",
    render: (row) => (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
        {row.role_name}
      </span>
    ),
  },
  { key: "date_of_birth",  label: "DOB",    align: "center" },
  { key: "gender",         label: "Gender", align: "center" },
  {
    key: "active",
    label: "Status",
    render: (row) => (
      <span
        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
          row.active
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-red-50 text-red-600 border border-red-200"
        }`}
      >
        <span className={`w-2 h-2 rounded-full ${row.active ? "bg-emerald-500" : "bg-red-500"}`} />
        {row.active ? "Active" : "Inactive"}
      </span>
    ),
  },
];

// ── Component ──────────────────────────────────────────────────────────────────
const EmployeeTable = () => {
  const token    = localStorage.getItem("token");
  const roleId   = parseInt(localStorage.getItem("role_id"));

  const [employees,     setEmployees]     = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks,    setQuickLinks]    = useState<any[]>([]);
  const [currentPage,   setCurrentPage]   = useState(1);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState<any>(null);

  // ── Fetch helpers ────────────────────────────────────────────────────────────
  const fetchDashboardInfo = async () => {
    try {
      const [links, dashboard] = await Promise.all([
        fetchDashboardLink(token),
        fetchDashboard(token),
      ]);
      setQuickLinks(links);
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
      title: `<span class="text-sm font-bold text-neutral-700 uppercase tracking-wider">${action} Employee?</span>`,
      html: `<p class="text-xs font-medium text-neutral-400">Are you sure you want to change this employee's access status to <strong>${action.toLowerCase()}d</strong>?</p>`,
      icon: "warning",
      iconColor: newStatus ? "#10b981" : "#f59e0b",
      showCancelButton: true,
      confirmButtonText: `Yes, ${action}`,
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: {
        popup: "rounded-2xl border border-neutral-100 shadow-xl",
        confirmButton: `px-4 py-2 rounded-xl text-xs font-bold text-white transition-all ${
          newStatus ? "bg-emerald-600 hover:bg-emerald-500" : "bg-amber-500 hover:bg-amber-400"
        }`,
        cancelButton: "px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 text-neutral-500 hover:bg-neutral-200 ml-2"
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

  // ── Build final columns (inject status renderer) ─────────────────────────────
  const tableColumns = columns.map((col) =>
    col.key === "active"
      ? {
          ...col,
          render: (row) => {
            const pill = (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  row.active
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-red-50 text-red-600 border-red-200"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${row.active ? "bg-emerald-500" : "bg-red-500"}`} />
                {row.active ? "Active" : "Inactive"}
              </span>
            );

            if (roleId === 2) return pill;

            return (
              <button
                type="button"
                onClick={() => toggleEmployeeStatus(row.id, row.active)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all duration-150 ${
                  row.active
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/60 hover:bg-emerald-100"
                    : "bg-red-50 text-red-600 border-red-200/60 hover:bg-red-100"
                }`}
              >
                {pill}
              </button>
            );
          },
        }
      : col
  );

  // ── Actions ──────────────────────────────────────────────────────────────────
  const actions = [
    {
      icon:  <Eye size={13} />,
      label: "View",
      link:  (row) => `/employee-views/${row.id}`,
      className: "hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/40",
    },
    ...(roleId !== 2
      ? [
          {
            icon:  <Pencil size={13} />,
            label: "Edit",
            link:  (row) => `/employee-form/${row.id}`,
          },
          {
            icon:  <Power size={13} />,
            label: "Toggle status",
            onClick: (row) => toggleEmployeeStatus(row.id, row.active),
            className: "hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50/40",
          },
        ]
      : []),
  ];

  // ── Pagination slice ─────────────────────────────────────────────────────────
  const totalPages       = Math.ceil(employees.length / ITEMS_PER_PAGE);
  const startIndex       = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEmployees = employees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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
    <div className="flex h-screen bg-slate-50">
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ Employees Table
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 mb-5 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Employee <span className="text-blue-600">Task Track</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Manage and monitor all employee records
              </p>
            </div>
            <div className="flex gap-3">
              {roleId !== 2 && (
                <Link
                  to="/add-employees"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm shadow-blue-600/20 flex items-center gap-2 transition"
                >
                  <FontAwesomeIcon icon={faUserPlus} /> Add New Employee
                </Link>
              )}
              <button
                onClick={downloadEmployeePDF}
                className="bg-slate-50 border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 font-semibold px-4 py-2 rounded-xl text-xs transition flex items-center gap-2"
              >
                Export PDF
              </button>
            </div>
          </div>

          <Table
            columns={tableColumns}
            data={currentEmployees}
            actions={actions}
            startIndex={startIndex}
            loading={loading}
            emptyMessage="No employee records found."
          />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={employees.length}
            itemsPerPage={ITEMS_PER_PAGE}
            visibleCount={currentEmployees.length}
            onPageChange={setCurrentPage}
          />
        </div>
      </main>
    </div>
  );
};

export default EmployeeTable;