import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import Swal from "sweetalert2";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import { fetchDashboardLink, fetchDashboard, fecthevents } from "@/shared/api";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";

import { BACKEND_URL } from "@/config";

const statusStyles = {
  upcoming: "bg-cyan-50 text-cyan-700 border border-cyan-200/60",
  completed: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
  cancelled: "bg-red-50 text-red-600 border border-red-200/60",
};

const statusDot = {
  upcoming: "bg-cyan-500",
  completed: "bg-emerald-500",
  cancelled: "bg-red-500",
};

const Events = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    eventType: "",
    eventDate: "",
    eventTitle: "",
    eventDescription: "",
    eventStatus: "upcoming",
  });
  const [formErrors, setFormErrors] = useState<Record<string, any>>({});
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";

  const navigate = useNavigate();
  const { id } = useParams();

  const HeaderTitle = isSuperUser
    ? "Superuser Dashboard"
    : isCompany
    ? "Company Dashboard"
    : roleId === 3
    ? "Employee Dashboard"
    : roleId === 2
    ? "HR Dashboard"
    : roleId === 1
    ? "Admin Dashboard"
    : "Dashboard";

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      if (!isSuperUser) {
        const links = await fetchDashboardLink(token);
        setQuickLinks(links.data || links);
      }
      const empDashboard = await fetchDashboard(token);
      const eventsData = await fecthevents(token);
      setEvents(eventsData);
      setDashboardData(empDashboard);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
      setError("Failed to load dashboard data. Please try again.");
      localStorage.removeItem("token");
      sessionStorage.clear();
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const errors: Record<string, any> = {};
    if (!newEvent.eventType) errors.eventType = "Event type is required.";
    if (!newEvent.eventDate) errors.eventDate = "Date is required.";
    if (!newEvent.eventTitle) errors.eventTitle = "Title is required.";
    if (!newEvent.eventDescription) errors.eventDescription = "Description is required.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddEvent = async () => {
    if (!validateForm()) return;

    const newId = events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;
    const payload = {
      id: newId,
      eventType: newEvent.eventType,
      eventTitle: newEvent.eventTitle,
      eventDate: newEvent.eventDate,
      eventDescription: newEvent.eventDescription,
      eventStatus: newEvent.eventStatus || "upcoming",
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/events/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add event.");
      }

      setShowModal(false);
      setNewEvent({ eventType: "", eventDate: "", eventTitle: "", eventDescription: "", eventStatus: "upcoming" });
      setFormErrors({});

      Swal.fire({ icon: "success", title: "Event Added!", text: "The new event was successfully saved.", timer: 2000, showConfirmButton: false });
      window.location.reload();
    } catch (error) {
      console.error("Add Event Error:", error);
      Swal.fire({ icon: "error", title: "Failed to Add Event", text: error.message || "Something went wrong." });
    }
  };

  // ── Error State ──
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

  // ── Loading State ──
  if (!dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
          Loading dashboard...
        </p>
      </div>
    );
  }

  const inputBase = "w-full px-3.5 py-2.5 border bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none transition-all focus:bg-white focus:ring-4 focus:ring-blue-500/5";
  const inputNormal = `${inputBase} border-slate-200 focus:border-blue-500/50`;
  const inputError = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-500/5`;
  const labelBase = "block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5";

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      {!isSuperUser && (
        <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />
      )}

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
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4 mb-6 shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Upcoming <span className="text-blue-600">Events</span>
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Browse and manage all scheduled company events
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2"
            >
              <FaIcons.FaPlus />
              Create New Event
            </button>
          </div>

          {/* Events Grid */}
          {events.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl py-16 text-center shadow-sm">
              <p className="text-3xl mb-3">📭</p>
              <p className="text-xs font-semibold text-slate-400">No events available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {events.map((event, index) => {
                const themeGradients = [
                  "from-blue-600 to-blue-800",
                  "from-cyan-600 to-cyan-800",
                  "from-emerald-600 to-emerald-800",
                  "from-blue-700 to-cyan-700",
                  "from-sky-600 to-sky-800",
                  "from-indigo-600 to-indigo-800",
                ];
                const gradient = themeGradients[index % themeGradients.length];

                return (
                  <div
                    key={event.id}
                    className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
                  >
                    {/* Card top accent bar */}
                    <div className={`h-1 w-full bg-gradient-to-r ${gradient}`} />

                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 uppercase tracking-wide">
                          {event.type}
                        </span>
                        <time className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                          {new Date(event.date).toLocaleDateString()}
                        </time>
                      </div>

                      <h2 className="text-sm font-black text-slate-800 mb-1 tracking-tight">
                        {event.title}
                      </h2>
                      <p className="text-xs font-medium text-slate-400 mb-2">
                        {event.employee}
                      </p>
                      <p className="text-xs text-slate-500 mb-4 line-clamp-3 leading-relaxed">
                        {event.description}
                      </p>

                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${statusStyles[event.status]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusDot[event.status] || "bg-slate-400"}`} />
                        {event.status}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-7 w-full max-w-lg space-y-4 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">Create New Event</h3>
                <p className="text-xs text-slate-400 mt-0.5">Fill in the details to schedule an event</p>
              </div>
              <button
                onClick={() => { setShowModal(false); setFormErrors({}); }}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold"
              >
                ×
              </button>
            </div>

            {[
              { label: "Event Type", name: "eventType", type: "text", placeholder: "e.g. Meeting" },
              { label: "Event Title", name: "eventTitle", type: "text", placeholder: "e.g. Q3 Review" },
              { label: "Event Date", name: "eventDate", type: "date", placeholder: "" },
              { label: "Description", name: "eventDescription", type: "textarea", placeholder: "Enter event description..." },
            ].map(({ label, name, type, placeholder }: any) => (
              <div key={name}>
                <label className={labelBase}>
                  {label} <span className="text-red-500">*</span>
                </label>
                {type === "textarea" ? (
                  <textarea
                    name={name}
                    value={newEvent[name]}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder={placeholder}
                    className={`${formErrors[name] ? inputError : inputNormal} resize-none`}
                  />
                ) : (
                  <input
                    type={type}
                    name={name}
                    value={newEvent[name]}
                    onChange={handleInputChange}
                    placeholder={placeholder}
                    className={formErrors[name] ? inputError : inputNormal}
                  />
                )}
                {formErrors[name] && (
                  <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors[name]}</p>
                )}
              </div>
            ))}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setNewEvent({ eventType: "", eventDate: "", eventTitle: "", eventDescription: "", eventStatus: "upcoming" });
                  setFormErrors({});
                }}
                className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEvent}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
              >
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;