import { useState, useEffect } from "react";
import { Calendar, Briefcase, UserCheck, LogOut, Clock } from "lucide-react";
import { fetchDashboardLink, fetchDashboard } from "../../utils/api";
import { useNavigate, useParams } from "react-router-dom";

import { BACKEND_URL } from "../../config";

const OfficeDetailsForm = ({ onNext, onPrev }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [officeData, setOfficeData] = useState({
    date_of_joining: "",
    probation_end:   "",
    job_role:        "",
    reporting_to:    "",
    date_of_leaving: "",
  });

  const [duration, setDuration] = useState({ years: 0, months: 0, days: 0 });
  const [quickLinks, setQuickLinks] = useState([]);
  const [existingData, setExistingData] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [empId, setId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchOfficeDetails = async () => {
    if (id) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/employee-office-details/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const office = data[0];
            setOfficeData(office);
            calculateDuration(office.date_of_joining, office.date_of_leaving);
            setExistingData(office);
            setIsUpdating(true);
            setId(office.id);
          }
        }
      } catch (err) {
        setError("Error fetching office details.");
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const links = await fetchDashboardLink(token);
        const dash   = await fetchDashboard(token);
        setQuickLinks(links);
        setDashboardData(dash);
      } catch (err) {
        setError("Failed to load dashboard");
      }
    };
    fetchLinks();
    fetchOfficeDetails();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...officeData, [name]: value };
    setOfficeData(updatedData);
    if (name === "date_of_joining" || name === "date_of_leaving") {
      calculateDuration(updatedData.date_of_joining, updatedData.date_of_leaving);
    }
  };

  const calculateDuration = (start, end) => {
    if (!start || !end) return;
    const startDate = new Date(start);
    const endDate   = new Date(end);
    let years  = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth()    - startDate.getMonth();
    let days   = endDate.getDate()     - startDate.getDate();
    if (days < 0)   { months--; days   += 30; }
    if (months < 0) { years--;  months += 12; }
    setDuration({ years, months, days });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(
        isUpdating
          ? `${BACKEND_URL}/api/employee-office-details/${id}/`
          : `${BACKEND_URL}/api/employee-office-details/`,
        {
          method: isUpdating ? "PUT" : "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(officeData),
        }
      );
      if (!response.ok) throw new Error("Failed to submit data.");
      if (onNext) onNext();
      setSuccess(isUpdating ? "Office details updated." : "Office details added.");
      setIsUpdating(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── LOADING ──
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-neutral-950">
        <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-b-4 border-amber-400" />
        <p className="ml-4 text-lg font-semibold text-neutral-400">Loading...</p>
      </div>
    );
  }

  const fields = [
    { label: "Date of Joining",  name: "date_of_joining", type: "date", icon: <Calendar  size={15} className="text-amber-400 flex-shrink-0" /> },
    { label: "Probation End",    name: "probation_end",   type: "date", icon: <Clock      size={15} className="text-amber-400 flex-shrink-0" /> },
    { label: "Job Role",         name: "job_role",        type: "text", icon: <Briefcase  size={15} className="text-amber-400 flex-shrink-0" /> },
    { label: "Reporting To",     name: "reporting_to",    type: "text", icon: <UserCheck  size={15} className="text-amber-400 flex-shrink-0" /> },
    { label: "Date of Leaving",  name: "date_of_leaving", type: "date", icon: <LogOut     size={15} className="text-amber-400 flex-shrink-0" /> },
  ];

  return (
    <div className="w-full">
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-60 rounded-full" />
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl px-8 py-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400 opacity-[0.03] rounded-full -translate-y-32 translate-x-32 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-400 opacity-[0.03] rounded-full translate-y-24 -translate-x-24 pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 text-center mb-10">
          <h2 className="text-3xl font-black text-white tracking-tight">
            ✦ <span className="text-amber-400">
              {isUpdating ? "UPDATE OFFICE DETAILS" : "ADD OFFICE DETAILS"}
            </span> ✦
          </h2>
          <div className="mt-3 h-0.5 w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto" />
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 space-y-10">
          <div>
            <SectionTitle title="Office Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">
              {fields.map(({ label, name, type, icon }) => (
                <div key={name}>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                    {label}
                  </label>
                  <div className="flex items-center gap-3 px-4 py-2.5 bg-neutral-800 border border-neutral-700 rounded-xl focus-within:ring-2 focus-within:ring-amber-400 focus-within:border-transparent transition-all duration-200">
                    {icon}
                    <input
                      type={type}
                      name={name}
                      value={officeData[name] || ""}
                      onChange={handleChange}
                      required
                      className="flex-1 bg-transparent text-white text-sm placeholder-neutral-600 focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Duration badge */}
          {officeData.date_of_joining && officeData.date_of_leaving && (
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 bg-opacity-10 border border-amber-400 border-opacity-30 rounded-xl">
                <span className="text-amber-400 text-sm">⏱</span>
                <p className="text-amber-400 text-sm font-semibold">
                  Duration: {duration.years} yr {duration.months} mo {duration.days} days
                </p>
              </div>
            </div>
          )}

          {/* ── Error / Success ── */}
          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 rounded-xl">
              <span className="text-red-400 text-lg mt-0.5">⚠</span>
              <p className="text-red-400 font-semibold text-sm">{error}</p>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-3 p-4 bg-green-500 bg-opacity-10 border border-green-500 border-opacity-30 rounded-xl">
              <span className="text-green-400 text-lg mt-0.5">✓</span>
              <p className="text-green-400 font-semibold text-sm">{success}</p>
            </div>
          )}

          {/* ── Buttons ── */}
          <div className="flex justify-between items-center pt-2 border-t border-neutral-800">
            <button
              type="button"
              onClick={onPrev}
              className="px-6 py-2.5 bg-neutral-800 text-neutral-300 border border-neutral-700 rounded-xl font-semibold text-sm hover:bg-neutral-700 hover:text-white hover:border-neutral-600 transition-all duration-200"
            >
              ← Previous
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2.5 bg-amber-400 text-neutral-900 rounded-xl font-black text-sm hover:bg-amber-300 transition-all duration-200 shadow-lg shadow-amber-400/20 hover:shadow-amber-400/40 tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Submitting..." : "Next →"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

const SectionTitle = ({ title }) => (
  <div className="flex items-center gap-3 mb-1">
    <div className="w-1 h-6 bg-amber-400 rounded-full" />
    <h3 className="text-base font-black text-white tracking-tight">{title}</h3>
    <div className="flex-1 h-px bg-neutral-800" />
  </div>
);

export default OfficeDetailsForm;