import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Mail, Phone, Calendar, User, Building2,
  Briefcase, ShieldCheck, FileText, CreditCard, Users,
  AlertCircle, UserCheck, Activity, FolderOpen, Bug,
  Clock, CheckCircle2, XCircle, Timer, TrendingUp,
  Award, Hash, Landmark, BookOpen, ChevronDown, ChevronUp,
  Download, Eye, Wallet, BarChart3, Target, Layers,
} from "lucide-react";

import { BACKEND_URL } from "@/config";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, Tabs, EmptyState, PageLoader } from "@/shared/components/ui";

// ─── Dummy Data ────────────────────────────────────────────────────────────────
const DUMMY_EMPLOYEE = {
  id: 1,
  first_name: "Riya",
  last_name: "Sharma",
  middle_name: "A.",
  username: "riya.sharma",
  company_email: "riya.sharma@techcorp.in",
  personal_email: "riya.personal@gmail.com",
  contact_number: "+91 98765 43210",
  date_of_birth: "1996-04-14",
  date_of_joining: "2021-07-01",
  probation_end: "2022-01-01",
  reporting_to: "Arjun Mehta",
  designation: "Senior Frontend Developer",
  role_name: "Frontend Developer",
  gender: "female",
  active: true,
  company_name: "TechCorp Solutions Pvt. Ltd.",
  profile_image: null,

  emergency_contacts: [
    { emergency_name: "Sunita Sharma", emergency_relation: "Mother", emergency_contact: "+91 98100 11223" },
    { emergency_name: "Vivek Sharma",  emergency_relation: "Father", emergency_contact: "+91 98100 44556" },
  ],

  nominee_details: [
    { nominee_name: "Sunita Sharma", nominee_relation: "Mother", nominee_dob: "1968-03-22", nominee_contact: "+91 98100 11223" },
  ],

  bank_details: [
    {
      bank_name: "HDFC Bank",
      branch_name: "Udaipur Main Branch",
      account_holder_name: "Riya A. Sharma",
      account_number: "50100123456789",
      ifsc_code: "HDFC0001234",
      account_type: "salary",
    },
  ],

  documents: {
    insurance_number: "INS-2024-00123",
    epf_member: "RJUDR0012345000012345",
    uan: "101234567890",
    aadhar: "documents/aadhar_riya.pdf",
    pan: "documents/pan_riya.pdf",
    dl: null,
    resume: "documents/resume_riya.pdf",
    appointment: "documents/appointment_riya.pdf",
    promotion: null,
    esic_card: "documents/esic_riya.pdf",
  },

  leave_balances: [
    { leave_type_name: "Casual Leave",  code: "CL", total_days: 12, used_days: 4 },
    { leave_type_name: "Sick Leave",    code: "SL", total_days: 10, used_days: 1 },
    { leave_type_name: "Personal Leave",code: "PL", total_days: 6,  used_days: 2 },
    { leave_type_name: "Earned Leave",  code: "EL", total_days: 15, used_days: 3 },
  ],

  leave_requests: [
    { id: 1, leave_type_name: "Casual Leave",   from_date: "2025-03-10", to_date: "2025-03-10", duration: "Single day",    status: "Admin Approved", reason: "Personal work"        },
    { id: 2, leave_type_name: "Sick Leave",      from_date: "2025-04-02", to_date: "2025-04-03", duration: "Multiple days", status: "Admin Approved", reason: "Fever"                },
    { id: 3, leave_type_name: "Personal Leave",  from_date: "2025-05-15", to_date: "2025-05-15", duration: "Single day",    status: "Pending",        reason: "Family function"      },
    { id: 4, leave_type_name: "Casual Leave",    from_date: "2025-06-20", to_date: "2025-06-20", duration: "Half day",      status: "HR Rejected",    reason: "Bank appointment"     },
  ],

  attendance_summary: {
    present: 18,
    absent: 2,
    late: 1,
    total_working_days: 22,
    avg_hours_per_day: "8h 12m",
    this_month: "May 2025",
  },

  recent_attendance: [
    { date: "2025-05-23", check_in: "09:02", check_out: "18:10", hours: "9h 08m", status: "Present" },
    { date: "2025-05-22", check_in: "09:15", check_out: "18:00", hours: "8h 45m", status: "Present" },
    { date: "2025-05-21", check_in: "09:30", check_out: "18:05", hours: "8h 35m", status: "Late"    },
    { date: "2025-05-20", check_in: null,     check_out: null,    hours: "—",      status: "Absent"  },
    { date: "2025-05-19", check_in: "09:00", check_out: "17:55", hours: "8h 55m", status: "Present" },
  ],

  projects: [
    { id: 1, project_name: "HRM Portal", client_name: "Internal", status: "In Progress", role: "Lead Developer",    start_date: "2024-01-15", end_date: "2025-06-30" },
    { id: 2, project_name: "E-Commerce App",  client_name: "RetailX Ltd.", status: "Completed",  role: "Frontend Dev",     start_date: "2023-06-01", end_date: "2024-03-31" },
    { id: 3, project_name: "Analytics Dashboard", client_name: "DataViz Inc.",  status: "On Hold",    role: "UI Developer",     start_date: "2025-02-01", end_date: "2025-08-01" },
  ],

  tasks: [
    { id: 1, task_name: "Design Leave Module UI",    project: "HRM Portal",      status: "Done",        progress: 100, due_date: "2025-04-30" },
    { id: 2, task_name: "API Integration – Kanban",  project: "HRM Portal",      status: "In Progress", progress: 65,  due_date: "2025-05-28" },
    { id: 3, task_name: "Build Product Filter",      project: "E-Commerce App",  status: "Done",        progress: 100, due_date: "2024-03-20" },
    { id: 4, task_name: "Chart Components",          project: "Analytics Dashboard", status: "Blocked", progress: 30,  due_date: "2025-06-10" },
  ],

  bugs: [
    { id: 1, title: "Date picker breaks on Safari",        project: "HRM Portal",      status: "Open",        priority: "High"     },
    { id: 2, title: "Sidebar collapses on mobile",         project: "HRM Portal",      status: "In Progress", priority: "Medium"   },
    { id: 3, title: "Cart total miscalculation",           project: "E-Commerce App",  status: "Done",        priority: "Critical" },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusColor = (s = "") => {
  const m: Record<string, string> = {
    "Admin Approved": "badge-green",
    "HR Approved": "badge-aqua",
    Pending: "badge-amber",
    "HR Rejected": "badge-red",
    "Admin Rejected": "badge-red",
    Done: "badge-green",
    "In Progress": "badge-brand",
    Open: "badge-amber",
    Blocked: "badge-red",
    Completed: "badge-green",
    "On Hold": "badge-slate",
    Present: "badge-green",
    Absent: "badge-red",
    Late: "badge-amber",
  };
  return m[s] ?? "badge-slate";
};

const priorityColor = (p = "") => {
  const m: Record<string, string> = {
    Critical: "badge-red",
    High: "badge-amber",
    Medium: "badge-brand",
    Low: "badge-green",
  };
  return m[p] ?? "badge-slate";
};

/** className must be one of the .badge-* classes */
const Badge = ({ children, className = "badge-slate" }: any) => <span className={className}>{children}</span>;

const InfoRow = ({ icon: Icon, label, value }: any) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 border-b border-ink-100 py-3 last:border-0">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-500">{label}</p>
        <p className="break-words text-sm font-semibold text-ink-800">{value}</p>
      </div>
    </div>
  );
};

const SectionCard = ({ title, children, collapsible = false }: any) => {
  const [open, setOpen] = useState(true);
  return (
    <Card
      title={title}
      actions={
        collapsible ? (
          <button type="button" className="btn-icon" onClick={() => setOpen((p) => !p)} aria-label="Toggle section">
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        ) : undefined
      }
    >
      {open ? children : null}
    </Card>
  );
};

const ProgressBar = ({ value, color = "teal" }: any) => {
  const colors: Record<string, string> = { teal: "bg-aqua-500", blue: "bg-brand-500", emerald: "bg-emerald-500", amber: "bg-amber-500", red: "bg-red-500" };
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
      <div className={`h-full rounded-full transition-all duration-500 ${colors[color] ?? colors.teal}`} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
};

const MINI_TONES: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  red: "bg-red-50 text-red-700 ring-red-600/15",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  blue: "bg-brand-50 text-brand-700 ring-brand-600/15",
  teal: "bg-aqua-50 text-aqua-700 ring-aqua-600/20",
};

// ─── Main Component ────────────────────────────────────────────────────────────
const EmployeeView = () => {
  const { id } = useParams();
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  const [emp,     setEmp]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<any>(null);
  const [tab,     setTab]     = useState("overview");

  useEffect(() => {
    if (!id) { setEmp(DUMMY_EMPLOYEE); setLoading(false); return; }
    setLoading(true);
    fetch(`${BACKEND_URL}/api/employees/${id}/full/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(r => { if (!r.ok) throw new Error("not_found"); return r.json(); })
      .then(data => setEmp(data))
      .catch(() => { setEmp(DUMMY_EMPLOYEE); }) // fallback to dummy
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <AppShell title="Employees">
      <PageLoader label="Loading profile…" />
    </AppShell>
  );

  if (error && !emp) return (
    <AppShell title="Employees">
      <EmptyState
        icon={AlertCircle}
        title="Employee not found"
        action={<Link to="/employee-details" className="btn-secondary">Back to employees</Link>}
      />
    </AppShell>
  );

  const fullName   = `${emp.first_name ?? ""} ${emp.last_name ?? ""}`.trim();
  const profileImg = emp.profile_image ? `${BACKEND_URL}/media/${emp.profile_image}` : null;
  const initials   = fullName.split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() ?? "").join("");

  const TABS = [
    { id: "overview",    label: "Overview",    icon: User        },
    { id: "leave",       label: "Leave",       icon: Calendar    },
    { id: "attendance",  label: "Attendance",  icon: Clock       },
    { id: "projects",    label: "Projects",    icon: FolderOpen  },
    { id: "tasks",       label: "Tasks",       icon: Target      },
    { id: "bugs",        label: "Bugs",        icon: Bug         },
    { id: "documents",   label: "Documents",   icon: FileText    },
    { id: "bank",        label: "Bank",        icon: Landmark    },
  ];

  return (
    <AppShell title="Employees">
      <PageHeader
        breadcrumbs={[{ label: "Employees", to: "/employee-details" }, { label: fullName || "Employee" }]}
        title={fullName || "Employee"}
        description="Profile, leave, attendance and records."
        actions={
          <Link to="/employee-details" className="btn-secondary">
            <ArrowLeft size={14} /> Back to employees
          </Link>
        }
      />

      <div className="space-y-6">
        {/* Profile header card */}
        <div className="card overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                {profileImg ? (
                  <img src={profileImg} alt={fullName} className="h-20 w-20 rounded-2xl object-cover ring-4 ring-white shadow-card" />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-gradient text-2xl font-bold text-white">
                    {initials}
                  </div>
                )}
                <span className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white ${emp.active ? "bg-emerald-500" : "bg-red-500"}`} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold tracking-tight text-ink-900">{fullName}</h3>
                  <Badge className={emp.active ? "badge-green" : "badge-red"}>{emp.active ? "Active" : "Inactive"}</Badge>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-brand-700">{emp.designation ?? emp.role_name ?? "—"}</p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-medium text-ink-600">
                  {emp.company_email && <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1"><Mail size={12} />{emp.company_email}</span>}
                  {emp.contact_number && <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1"><Phone size={12} />{emp.contact_number}</span>}
                  {emp.company_name && <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1"><Building2 size={12} />{emp.company_name}</span>}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {[
                  { label: "Joined",     value: emp.date_of_joining ?? "—" },
                  { label: "Role",       value: emp.role_name ?? "—" },
                  { label: "Reports to", value: emp.reporting_to ?? "—" },
                ].map(({ label, value }: any) => (
                  <div key={label} className="min-w-[96px] rounded-xl border border-ink-100 bg-ink-50 px-4 py-2.5">
                    <p className="text-xs font-medium text-ink-500">{label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink-800">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {emp.attendance_summary && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: "Present",      value: emp.attendance_summary.present,            color: "emerald" },
                  { label: "Absent",       value: emp.attendance_summary.absent,             color: "red" },
                  { label: "Late",         value: emp.attendance_summary.late,               color: "amber" },
                  { label: "Working days", value: emp.attendance_summary.total_working_days, color: "blue" },
                  { label: "Avg hours",    value: emp.attendance_summary.avg_hours_per_day,  color: "teal" },
                ].map(({ label, value, color }: any) => (
                  <div key={label} className={`rounded-xl px-3.5 py-2.5 ring-1 ring-inset ${MINI_TONES[color]}`}>
                    <p className="text-xs font-medium opacity-80">{label}</p>
                    <p className="text-lg font-bold">{value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-ink-100 px-3">
            <Tabs items={TABS as any} value={tab as any} onChange={(t: any) => setTab(t)} className="border-b-0" />
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: OVERVIEW
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Personal */}
            <SectionCard title="Personal Info">
              <InfoRow icon={Mail} label="Personal Email"  value={emp.personal_email} />
              <InfoRow icon={Phone} label="Contact"         value={emp.contact_number} />
              <InfoRow icon={Calendar} label="Date of Birth"   value={emp.date_of_birth} />
              <InfoRow icon={User} label="Gender"          value={emp.gender ? emp.gender.charAt(0).toUpperCase() + emp.gender.slice(1) : null} />
            </SectionCard>

            {/* Work */}
            <SectionCard title="Work Details">
              <InfoRow icon={Building2} label="Company"         value={emp.company_name} />
              <InfoRow icon={Mail} label="Company Email"   value={emp.company_email} />
              <InfoRow icon={Award} label="Role"            value={emp.role_name} />
              <InfoRow icon={Briefcase} label="Designation"     value={emp.designation} />
              <InfoRow icon={UserCheck} label="Reporting To"    value={emp.reporting_to} />
              <InfoRow icon={Calendar} label="Date of Joining" value={emp.date_of_joining} />
              <InfoRow icon={Calendar} label="Probation End"   value={emp.probation_end} />
            </SectionCard>

            {/* Account */}
            <SectionCard title="Account Info">
              <InfoRow icon={ShieldCheck} label="Status"   value={emp.active ? "Active" : "Inactive"} />
              <InfoRow icon={User} label="Username" value={emp.username} />
              <InfoRow icon={Hash} label="Employee ID" value={emp.id ? `EMP-${String(emp.id).padStart(5, "0")}` : null} />
              <InfoRow icon={Mail} label="Email"    value={emp.company_email} />
            </SectionCard>

            {/* Emergency Contacts */}
            {emp.emergency_contacts?.length > 0 && (
              <div className="lg:col-span-3">
                <SectionCard title="Emergency Contacts">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {emp.emergency_contacts.map((ec, i) => (
                      <div key={i} className="bg-ink-50 border border-ink-100 rounded-xl p-3.5">
                        <p className="text-xs font-semibold text-ink-800 mb-1">{ec.emergency_name}</p>
                        <Badge className="badge-red">{ec.emergency_relation}</Badge>
                        <p className="text-xs text-ink-500 mt-2 flex items-center gap-1"><Phone size={10} />{ec.emergency_contact}</p>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {/* Nominees */}
            {emp.nominee_details?.length > 0 && (
              <div className="lg:col-span-3">
                <SectionCard title="Nominee Details">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {emp.nominee_details.map((nom, i) => (
                      <div key={i} className="bg-ink-50 border border-ink-100 rounded-xl p-3.5">
                        <p className="text-xs font-semibold text-ink-800 mb-1">{nom.nominee_name}</p>
                        <Badge className="badge-amber">{nom.nominee_relation}</Badge>
                        <div className="mt-2 space-y-1">
                          <p className="text-xs text-ink-500 flex items-center gap-1"><Calendar size={10} />DOB: {nom.nominee_dob}</p>
                          <p className="text-xs text-ink-500 flex items-center gap-1"><Phone size={10} />{nom.nominee_contact}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: LEAVE
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "leave" && (
          <div className="space-y-5">
            {/* Leave Balance Cards */}
            {emp.leave_balances?.length > 0 && (
              <SectionCard title="Leave Balance">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {emp.leave_balances.map((lb, i) => {
                    const pct = lb.total_days > 0 ? Math.round((lb.used_days / lb.total_days) * 100) : 0;
                    const remaining = lb.total_days - lb.used_days;
                    return (
                      <div key={i} className="bg-ink-50 border border-ink-100 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-ink-400">{lb.code}</span>
                          <Badge className="badge-aqua">{remaining} left</Badge>
                        </div>
                        <p className="text-xs font-bold text-ink-700 mb-2">{lb.leave_type_name}</p>
                        <ProgressBar value={pct} color={pct > 70 ? "red" : pct > 40 ? "amber" : "teal"} />
                        <div className="flex justify-between mt-1.5 text-xs text-ink-400 font-semibold">
                          <span>{lb.used_days} used</span>
                          <span>{lb.total_days} total</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            )}

            {/* Leave Requests Table */}
            {emp.leave_requests?.length > 0 && (
              <SectionCard title="Leave Requests">
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        {["Leave Type", "From", "To", "Duration", "Reason", "Status"].map(h => (
                          <th key={h} className="whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {emp.leave_requests.map((lr, i) => (
                        <tr key={i}>
                          <td className="font-semibold text-ink-800">{lr.leave_type_name}</td>
                          <td>{lr.from_date}</td>
                          <td>{lr.to_date ?? lr.from_date}</td>
                          <td><Badge className="badge-slate">{lr.duration}</Badge></td>
                          <td className="max-w-[180px] truncate">{lr.reason}</td>
                          <td><Badge className={statusColor(lr.status)}>{lr.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: ATTENDANCE
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "attendance" && (
          <div className="space-y-5">
            {/* Summary */}
            {emp.attendance_summary && (
              <SectionCard title={`Attendance Summary — ${emp.attendance_summary.this_month}`}>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: "Present",      value: emp.attendance_summary.present,          color: "emerald" },
                    { label: "Absent",       value: emp.attendance_summary.absent,           color: "red"     },
                    { label: "Late",         value: emp.attendance_summary.late,             color: "amber"   },
                    { label: "Working Days", value: emp.attendance_summary.total_working_days,color: "blue"   },
                    { label: "Avg Hours",    value: emp.attendance_summary.avg_hours_per_day, color: "teal"   },
                  ].map(({ label, value, color }: any) => {
                    const cls = {
                      emerald: MINI_TONES.emerald,
                      red:     MINI_TONES.red,
                      amber:   MINI_TONES.amber,
                      blue:    MINI_TONES.blue,
                      teal:    MINI_TONES.teal,
                    }[color];
                    return (
                      <div key={label} className={`${cls} ring-1 ring-inset rounded-xl px-4 py-3`}>
                        <p className="text-xs font-medium opacity-60 mb-0.5">{label}</p>
                        <p className="text-2xl font-semibold">{value}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Attendance rate bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold text-ink-500 mb-1">
                    <span>Attendance Rate</span>
                    <span className="text-aqua-600">{Math.round((emp.attendance_summary.present / emp.attendance_summary.total_working_days) * 100)}%</span>
                  </div>
                  <ProgressBar value={(emp.attendance_summary.present / emp.attendance_summary.total_working_days) * 100} color="teal" />
                </div>
              </SectionCard>
            )}

            {/* Recent Attendance Table */}
            {emp.recent_attendance?.length > 0 && (
              <SectionCard title="Recent Attendance">
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        {["Date", "Check In", "Check Out", "Hours", "Status"].map(h => (
                          <th key={h} className="whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {emp.recent_attendance.map((a, i) => (
                        <tr key={i}>
                          <td className="font-semibold text-ink-800">{a.date}</td>
                          <td className="font-mono text-ink-600">{a.check_in ?? "—"}</td>
                          <td className="font-mono text-ink-600">{a.check_out ?? "—"}</td>
                          <td className="font-semibold text-ink-800">{a.hours}</td>
                          <td><Badge className={statusColor(a.status)}>{a.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: PROJECTS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "projects" && (
          <SectionCard title="Assigned Projects">
            {emp.projects?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {emp.projects.map((p, i) => (
                  <div key={i} className="bg-ink-50 border border-ink-100 rounded-xl p-4 hover:border-brand-200 transition">
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center">
                        <FolderOpen size={14} className="text-brand-600" />
                      </div>
                      <Badge className={statusColor(p.status)}>{p.status}</Badge>
                    </div>
                    <p className="text-sm font-semibold text-ink-800 mb-0.5">{p.project_name}</p>
                    <p className="text-xs text-brand-600 font-bold mb-2">Role: {p.role}</p>
                    <div className="space-y-1 text-xs text-ink-400 font-semibold">
                      <p className="flex items-center gap-1"><Building2 size={9} />Client: {p.client_name}</p>
                      <p className="flex items-center gap-1"><Calendar size={9} />{p.start_date} → {p.end_date}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="py-6 text-center text-sm text-ink-500">No projects assigned yet.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: TASKS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "tasks" && (
          <SectionCard title="Tasks">
            {emp.tasks?.length > 0 ? (
              <div className="space-y-3">
                {emp.tasks.map((t, i) => (
                  <div key={i} className="bg-ink-50 border border-ink-100 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="text-xs font-semibold text-ink-800">{t.task_name}</p>
                        <p className="text-xs text-brand-500 font-bold mt-0.5">{t.project}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <Badge className={statusColor(t.status)}>{t.status}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <ProgressBar value={t.progress} color={t.progress === 100 ? "emerald" : t.status === "Blocked" ? "red" : "blue"} />
                      </div>
                      <span className="text-xs font-semibold text-ink-500 shrink-0">{t.progress}%</span>
                      <span className="text-xs text-ink-400 font-semibold shrink-0 flex items-center gap-0.5"><Calendar size={9} />{t.due_date}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="py-6 text-center text-sm text-ink-500">No tasks assigned yet.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: BUGS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "bugs" && (
          <SectionCard title="Bug Reports">
            {emp.bugs?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      {["Bug Title", "Project", "Priority", "Status"].map(h => (
                        <th key={h} className="whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {emp.bugs.map((b, i) => (
                      <tr key={i}>
                        <td className="font-semibold text-ink-800">{b.title}</td>
                        <td>{b.project}</td>
                        <td><Badge className={priorityColor(b.priority)}>{b.priority}</Badge></td>
                        <td><Badge className={statusColor(b.status)}>{b.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="py-6 text-center text-sm text-ink-500">No bugs assigned.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: DOCUMENTS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "documents" && emp.documents && (
          <div className="space-y-5">
            {/* File docs */}
            <SectionCard title="Uploaded Documents">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {[
                  { key: "aadhar",      label: "Aadhar Card"   },
                  { key: "pan",         label: "PAN Card"      },
                  { key: "dl",          label: "Driving Licence" },
                  { key: "resume",      label: "Resume"        },
                  { key: "appointment", label: "Appointment"   },
                  { key: "promotion",   label: "Promotion"     },
                  { key: "esic_card",   label: "ESIC Card"     },
                ].map(({ key, label }: any) => (
                  <div
                    key={key}
                    className={`flex items-center gap-2 border rounded-xl px-3 py-3 ${
                      emp.documents[key]
                        ? "bg-white border-ink-200 hover:border-aqua-300 hover:bg-aqua-50/30 cursor-pointer"
                        : "bg-ink-50 border-ink-100 opacity-40 cursor-not-allowed"
                    } transition`}
                    onClick={() => emp.documents[key] && window.open(`${BACKEND_URL}/media/${emp.documents[key]}`, "_blank")}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${emp.documents[key] ? "bg-aqua-50 border-aqua-100" : "bg-ink-100 border-ink-200"}`}>
                      <FileText size={12} className={emp.documents[key] ? "text-aqua-600" : "text-ink-400"} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink-600">{label}</p>
                      <p className={`text-xs font-semibold ${emp.documents[key] ? "text-aqua-600" : "text-ink-400"}`}>
                        {emp.documents[key] ? "Available" : "Not uploaded"}
                      </p>
                    </div>
                    {emp.documents[key] && <Download size={10} className="text-ink-300 ml-auto" />}
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* ID Numbers */}
            <SectionCard title="Identity & Compliance Numbers">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "Insurance Number", value: emp.documents.insurance_number },
                  { label: "EPF Member ID",    value: emp.documents.epf_member       },
                  { label: "UAN",              value: emp.documents.uan              },
                ].map(({ label, value }: any) => (
                  <div key={label} className="bg-ink-50 border border-ink-100 rounded-xl px-4 py-3">
                    <p className="text-xs font-medium text-ink-400 mb-1">{label}</p>
                    <p className="text-xs font-semibold text-ink-800 font-mono">{value ?? <span className="text-ink-300">—</span>}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: BANK
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "bank" && (
          <SectionCard title="Bank Details">
            {emp.bank_details?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {emp.bank_details.map((bank, i) => (
                  <div key={i} className="surface-hero rounded-2xl p-5 text-white">
                    {/* Decorative circles */}
                    <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5" />
                    <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-xs font-medium text-white/50">Bank</p>
                          <p className="text-sm font-semibold text-white">{bank.bank_name}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                          <CreditCard size={18} className="text-white/80" />
                        </div>
                      </div>

                      <p className="text-xs font-medium text-white/40 mb-0.5">Account Number</p>
                      <p className="text-base font-semibold font-mono tracking-widest text-white mb-4">
                        {"•••• ".repeat(Math.floor((bank.account_number?.length ?? 4) / 4 - 1))}
                        {bank.account_number?.slice(-4)}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: "Holder",   value: bank.account_holder_name },
                          { label: "Branch",   value: bank.branch_name         },
                          { label: "IFSC",     value: bank.ifsc_code           },
                          { label: "Type",     value: bank.account_type        },
                        ].map(({ label, value }: any) => (
                          <div key={label}>
                            <p className="text-xs font-medium text-white/40 mb-0.5">{label}</p>
                            <p className="text-xs font-bold text-white/80 capitalize">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="py-6 text-center text-sm text-ink-500">No bank details added.</p>}
          </SectionCard>
        )}

      </div>
    </AppShell>
  );
};

export default EmployeeView;