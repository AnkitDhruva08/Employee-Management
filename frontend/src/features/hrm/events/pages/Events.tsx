import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import Swal from "sweetalert2";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader, Modal, Field } from "@/shared/components/ui";
import { CalendarDays } from "lucide-react";
import { fetchDashboard, fecthevents } from "@/shared/api";

import { BACKEND_URL } from "@/config";

const statusBadge: Record<string, string> = {
  upcoming: "badge-aqua",
  completed: "badge-green",
  cancelled: "badge-red",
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
  const [error, setError] = useState<any>(null);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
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
      <AppShell title="Events">
        <Card className="mx-auto max-w-sm text-center">
          <p className="text-sm font-semibold text-ink-900">Data retrieval failure</p>
          <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
        </Card>
      </AppShell>
    );
  }

  // ── Loading State ──
  if (!dashboardData) {
    return (
      <AppShell title="Events">
        <PageLoader label="Loading events…" />
      </AppShell>
    );
  }

  const closeModal = () => {
    setShowModal(false);
    setNewEvent({ eventType: "", eventDate: "", eventTitle: "", eventDescription: "", eventStatus: "upcoming" });
    setFormErrors({});
  };

  const fields: any[] = [
    { label: "Event type", name: "eventType", type: "text", placeholder: "e.g. Meeting" },
    { label: "Event title", name: "eventTitle", type: "text", placeholder: "e.g. Q3 Review" },
    { label: "Event date", name: "eventDate", type: "date", placeholder: "" },
    { label: "Description", name: "eventDescription", type: "textarea", placeholder: "Enter event description..." },
  ];

  return (
    <AppShell title="Events">
      <PageHeader
        eyebrow="Company"
        title="Events"
        description="Browse and manage all scheduled company events."
        actions={
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <FaIcons.FaPlus />
            Create event
          </button>
        }
      />

      {events.length === 0 ? (
        <Card>
          <EmptyState icon={CalendarDays} title="No events available" description="Scheduled events will show up here." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <div key={event.id} className="card-hover brand-rule p-5">
              <div className="mb-3 flex items-start justify-between">
                <span className="badge-brand capitalize">{event.type}</span>
                <time className="text-xs font-medium text-ink-400">{new Date(event.date).toLocaleDateString()}</time>
              </div>

              <h3 className="mb-1 text-sm font-semibold text-ink-900">{event.title}</h3>
              <p className="mb-2 text-xs font-medium text-ink-500">{event.employee}</p>
              <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-ink-500">{event.description}</p>

              <span className={`${statusBadge[event.status] || "badge-slate"} capitalize`}>{event.status}</span>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          title="Create event"
          onClose={closeModal}
          footer={
            <>
              <button type="button" onClick={closeModal} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleAddEvent} className="btn-primary">
                Add event
              </button>
            </>
          }
        >
          <div className="space-y-4">
            {fields.map(({ label, name, type, placeholder }) => (
              <Field key={name} label={label} required error={formErrors[name]}>
                {type === "textarea" ? (
                  <textarea
                    name={name}
                    value={newEvent[name]}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder={placeholder}
                    className={`form-input resize-none ${formErrors[name] ? "border-red-300" : ""}`}
                  />
                ) : (
                  <input
                    type={type}
                    name={name}
                    value={newEvent[name]}
                    onChange={handleInputChange}
                    placeholder={placeholder}
                    className={`form-input ${formErrors[name] ? "border-red-300" : ""}`}
                  />
                )}
              </Field>
            ))}
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default Events;
