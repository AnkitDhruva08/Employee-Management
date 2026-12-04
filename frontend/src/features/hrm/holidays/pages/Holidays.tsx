// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader, Modal, Field } from "@/shared/components/ui";
import { CalendarDays, Pencil, Download, Plus } from "lucide-react";
import { fetchDashboard, fetchHolidays } from "@/shared/api";
import { BACKEND_URL } from "@/config";

import { toast } from "@/shared/components/feedback/Toast"; // ✅ replaced Swal import

const HoliDays = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentHoliday, setCurrentHoliday] = useState<any>(null);
  const [newHoliday, setNewHoliday] = useState({ name: "", date: "", day_name: "" });
  const [holidays, setHolidays] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";

  const fetchAllData = async () => {
    if (!token) { navigate("/login"); return; }
    try {
      const calender = await fetchHolidays(token);
      const empDashboard = await fetchDashboard(token);
      setHolidays(calender.results);
      setDashboardData(empDashboard);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load data. Please try again.");
      if (err.response && err.response.status === 401) {
        // ✅ replaced Swal
        toast.error("Session Expired", "Please log in again.");
        setTimeout(() => {
          localStorage.removeItem("token");
          sessionStorage.clear();
          navigate("/login");
        }, 1500);
      }
    }
  };

  useEffect(() => { fetchAllData(); }, [token, navigate]);

  const holidaysByMonth = holidays.reduce((acc, holiday) => {
    const date = new Date(holiday.date);
    if (isNaN(date.getTime())) return acc;
    const month = date.toLocaleString("default", { month: "long", year: "numeric" });
    if (!acc[month]) acc[month] = [];
    acc[month].push(holiday);
    return acc;
  }, {});

  const handleHolidayFormChange = (e) => {
    const { name, value } = e.target;
    if (name === "date") {
      const dayName = new Date(value).toLocaleDateString("en-US", { weekday: "long" });
      if (isEditing) setCurrentHoliday((prev) => ({ ...prev, date: value, day_name: dayName }));
      else setNewHoliday((prev) => ({ ...prev, date: value, day_name: dayName }));
    } else {
      if (isEditing) setCurrentHoliday((prev) => ({ ...prev, [name]: value }));
      else setNewHoliday((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddHoliday = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/holidays/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(newHoliday),
      });
      const data = await response.json();
      if (response.ok) {
        // ✅ replaced Swal
        toast.success("Success!", "New holiday has been added successfully.");
        handleCloseModal();
        fetchAllData();
      } else {
        const errorMessage = typeof data.error === "string" ? data.error : (data.name ? data.name[0] : null) || "Failed to add holiday.";
        // ✅ replaced Swal
        toast.error("Error", errorMessage);
      }
    } catch (err) {
      // ✅ replaced Swal
      toast.error("Server Error", "Something went wrong while connecting to the server.");
    }
  };

  const handleEditClick = (holiday) => {
    setIsEditing(true);
    const formattedDate = holiday.date ? new Date(holiday.date).toISOString().split("T")[0] : "";
    setCurrentHoliday({ ...holiday, date: formattedDate });
    setShowModal(true);
  };

  const handleUpdateHoliday = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/holidays/${currentHoliday.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(currentHoliday),
      });
      const data = await response.json();
      if (response.ok) {
        // ✅ replaced Swal
        toast.success("Success!", "Holiday has been updated successfully.");
        handleCloseModal();
        fetchAllData();
      } else {
        const errorMessage = typeof data.error === "string" ? data.error : (data.name ? data.name[0] : null) || "Failed to update holiday.";
        // ✅ replaced Swal
        toast.error("Error", errorMessage);
      }
    } catch (err) {
      // ✅ replaced Swal
      toast.error("Server Error", "Something went wrong while connecting to the server.");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setCurrentHoliday(null);
    setNewHoliday({ name: "", date: "", day_name: "" });
  };

  const logoPath = dashboardData?.company_logo;
  const logoUrl = logoPath ? `${BACKEND_URL}/${logoPath.startsWith("media/") ? "" : "media/"}${logoPath}` : null;

  const getBase64ImageFromURL = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext("2d").drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = reject;
      img.src = url;
    });

  const generatePDF = async () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    try {
      if (logoUrl) {
        const logoBase64 = await getBase64ImageFromURL(logoUrl);
        doc.addImage(logoBase64, "PNG", 15, 10, 30, 15);
      }
    } catch (err) { console.warn("Logo not added:", err); }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.text(dashboardData?.company || "Company Name", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(14);
    doc.setTextColor(60, 60, 60);
    doc.text("Holiday Calendar FY 2025-26", pageWidth / 2, 30, { align: "center" });
    doc.setDrawColor(47, 68, 242);
    doc.setLineWidth(0.5);
    doc.line(10, 35, pageWidth - 10, 35);

    const rows = holidays.map((holiday, index) => [
      index + 1, holiday.name, new Date(holiday.date).toLocaleDateString(), holiday.day_name,
    ]);

    autoTable(doc, {
      head: [["#", "Holiday Name", "Date", "Day"]],
      body: rows,
      startY: 40,
      styles: { fontSize: 10, cellPadding: 5, valign: "middle" },
      headStyles: { fillColor: [47, 68, 242], textColor: 255, fontStyle: "bold", halign: "center" },
      alternateRowStyles: { fillColor: [238, 242, 255] },
      columnStyles: { 0: { halign: "center", cellWidth: 15 }, 2: { cellWidth: 40, halign: "center" }, 3: { cellWidth: 30, halign: "center" } },
      didDrawPage: (data) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Generated on: " + new Date().toLocaleDateString(), 15, pageHeight - 10);
        doc.text(`Page ${data.pageNumber}`, pageWidth - 30, pageHeight - 10, { align: "right" });
      },
    });
    doc.save("Holiday-Calendar-FY2025-26.pdf");
  };

  if (error) {
    return (
      <AppShell title="Holiday calendar">
        <Card className="mx-auto max-w-sm text-center">
          <p className="text-sm font-semibold text-ink-900">Data retrieval failure</p>
          <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
        </Card>
      </AppShell>
    );
  }

  if (!dashboardData) {
    return (
      <AppShell title="Holiday calendar">
        <PageLoader label="Loading holidays…" />
      </AppShell>
    );
  }

  const canManage = isCompany || roleId === 1;

  return (
    <AppShell title="Holiday calendar">
      <PageHeader
        eyebrow="HRM"
        title="Holiday calendar"
        description="View and manage company holidays by month."
        actions={
          <>
            <button onClick={generatePDF} className="btn-secondary">
              <Download className="h-4 w-4" />
              Download PDF
            </button>
            {canManage && (
              <button
                onClick={() => { setIsEditing(false); setShowModal(true); }}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                Add holiday
              </button>
            )}
          </>
        }
      />

      {Object.keys(holidaysByMonth).length === 0 ? (
        <Card>
          <EmptyState icon={CalendarDays} title="No holidays available" description="Added holidays will be listed by month." />
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(holidaysByMonth).map(([month, holidaysInMonth]: [string, any]) => (
            <Card
              key={month}
              title={month}
              actions={
                <span className="badge-brand">
                  {holidaysInMonth.length} holiday{holidaysInMonth.length > 1 ? "s" : ""}
                </span>
              }
              bodyClassName="p-0"
            >
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      {["#", "Holiday name", "Date", "Day", ...(canManage ? ["Actions"] : [])].map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {holidaysInMonth.map((holiday, index) => (
                      <tr key={holiday.id}>
                        <td className="text-xs font-semibold text-ink-400">{String(index + 1).padStart(2, "0")}</td>
                        <td className="font-semibold text-ink-900">{holiday.name}</td>
                        <td>{new Date(holiday.date).toLocaleDateString()}</td>
                        <td>
                          <span className="badge-slate">{holiday.day_name}</span>
                        </td>
                        {canManage && (
                          <td>
                            <button onClick={() => handleEditClick(holiday)} className="btn-icon" title="Edit">
                              <Pencil className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          size="sm"
          title={isEditing ? "Edit holiday" : "Add holiday"}
          onClose={handleCloseModal}
          footer={
            <>
              <button onClick={handleCloseModal} className="btn-secondary">
                Cancel
              </button>
              <button onClick={isEditing ? handleUpdateHoliday : handleAddHoliday} className="btn-primary">
                {isEditing ? "Update holiday" : "Add holiday"}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Holiday name" required>
              <input
                type="text"
                name="name"
                value={isEditing ? currentHoliday.name : newHoliday.name}
                onChange={handleHolidayFormChange}
                placeholder="Enter holiday name"
                className="form-input"
                required
              />
            </Field>
            <Field label="Date" required>
              <input
                type="date"
                name="date"
                min={new Date().toISOString().split("T")[0]}
                value={isEditing ? currentHoliday.date : newHoliday.date}
                onChange={handleHolidayFormChange}
                className="form-input"
                required
              />
            </Field>
            <Field label="Day (auto-generated)">
              <input
                type="text"
                name="day_name"
                value={isEditing ? currentHoliday.day_name : newHoliday.day_name}
                disabled
                placeholder="Day will appear here"
                className="form-input"
              />
            </Field>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default HoliDays;
