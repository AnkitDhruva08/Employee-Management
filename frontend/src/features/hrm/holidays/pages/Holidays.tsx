// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Header from "@/shared/layouts/Header";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import { fetchDashboardLink, fetchDashboard, fetchHolidays } from "@/shared/api";
import Sidebar from "@/shared/layouts/Sidebar";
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
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const HeaderTitle = "Holiday Calendar";

  const fetchAllData = async () => {
    if (!token) { navigate("/login"); return; }
    try {
      const links = await fetchDashboardLink(token);
      const calender = await fetchHolidays(token);
      const empDashboard = await fetchDashboard(token);
      setHolidays(calender.results);
      setQuickLinks(links.data || links);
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
    doc.setDrawColor(13, 148, 136);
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
      headStyles: { fillColor: [13, 148, 136], textColor: 255, fontStyle: "bold", halign: "center" },
      alternateRowStyles: { fillColor: [240, 253, 250] },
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
      <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
        <div className="p-8 rounded-2xl text-center max-w-sm bg-white border border-red-100 shadow-xl shadow-red-500/5">
          <p className="text-sm font-semibold text-slate-800 mb-1">Data Retrieval Failure</p>
          <p className="text-xs text-red-500 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
          Loading dashboard data...
        </p>
      </div>
    );
  }

  const inputBase = "w-full px-3.5 py-2.5 border bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none transition-all focus:bg-white focus:ring-4 focus:ring-blue-500/5 border-slate-200 focus:border-blue-500/50";
  const labelBase = "block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5";

  const themeGradients = [
    "from-blue-600 to-blue-800",
    "from-cyan-600 to-cyan-800",
    "from-emerald-600 to-emerald-800",
    "from-blue-700 to-cyan-700",
    "from-sky-600 to-sky-800",
    "from-indigo-600 to-indigo-800",
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ {HeaderTitle}
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 mb-6 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Holiday <span className="text-blue-600">Calendar</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                View and manage company holidays by month
              </p>
            </div>
            <div className="flex gap-2.5">
              {(isCompany || roleId === 1) && (
                <button
                  onClick={() => { setIsEditing(false); setShowModal(true); }}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20"
                >
                  + Add New Holiday
                </button>
              )}
              <button
                onClick={generatePDF}
                className="bg-slate-50 border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 font-semibold px-4 py-2 rounded-xl text-xs transition"
              >
                Download PDF
              </button>
            </div>
          </div>

          {Object.keys(holidaysByMonth).length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl py-16 text-center shadow-sm">
              <p className="text-3xl mb-3">📅</p>
              <p className="text-xs font-semibold text-slate-400">No holidays available</p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(holidaysByMonth).map(([month, holidaysInMonth], idx) => (
                <div key={month} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
                  <div className={`h-1 w-full bg-gradient-to-r ${themeGradients[idx % themeGradients.length]}`} />
                  <div className="p-5">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                      <h2 className="text-sm font-black text-slate-800 tracking-tight">{month}</h2>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        {holidaysInMonth.length} holiday{holidaysInMonth.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            {["#", "Holiday Name", "Date", "Day", ...(isCompany || roleId === 1 ? ["Actions"] : [])].map((col) => (
                              <th key={col} className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {holidaysInMonth.map((holiday, index) => (
                            <tr key={holiday.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                              <td className="px-4 py-3 text-xs font-bold text-slate-400">
                                {String(index + 1).padStart(2, "0")}
                              </td>
                              <td className="px-4 py-3 text-xs font-bold text-slate-800">{holiday.name}</td>
                              <td className="px-4 py-3 text-xs text-slate-500">
                                {new Date(holiday.date).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-200">
                                  {holiday.day_name}
                                </span>
                              </td>
                              {(isCompany || roleId === 1) && (
                                <td className="px-4 py-3">
                                  <button
                                    onClick={() => handleEditClick(holiday)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition text-xs font-bold"
                                    title="Edit"
                                  >
                                    ✎
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-7 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">
                  {isEditing ? "Edit Holiday" : "Add New Holiday"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isEditing ? "Update the holiday details" : "Schedule a new company holiday"}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelBase}>Holiday Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="name"
                  value={isEditing ? currentHoliday.name : newHoliday.name}
                  onChange={handleHolidayFormChange}
                  placeholder="Enter holiday name"
                  className={inputBase}
                  required
                />
              </div>
              <div>
                <label className={labelBase}>Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  name="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={isEditing ? currentHoliday.date : newHoliday.date}
                  onChange={handleHolidayFormChange}
                  className={inputBase}
                  required
                />
              </div>
              <div>
                <label className={labelBase}>Day (Auto-generated)</label>
                <input
                  type="text"
                  name="day_name"
                  value={isEditing ? currentHoliday.day_name : newHoliday.day_name}
                  disabled
                  placeholder="Day will appear here"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-100 rounded-xl text-xs text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={isEditing ? handleUpdateHoliday : handleAddHoliday}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
              >
                {isEditing ? "Update Holiday" : "Add Holiday"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HoliDays;