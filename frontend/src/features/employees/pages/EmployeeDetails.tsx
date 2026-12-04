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
  const m = {
    "Admin Approved": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "HR Approved":    "bg-teal-100    text-teal-700    border-teal-200",
    "Pending":        "bg-amber-100   text-amber-700   border-amber-200",
    "HR Rejected":    "bg-red-100     text-red-600     border-red-200",
    "Admin Rejected": "bg-red-100     text-red-600     border-red-200",
    "Done":           "bg-emerald-100 text-emerald-700 border-emerald-200",
    "In Progress":    "bg-blue-100    text-blue-700    border-blue-200",
    "Open":           "bg-amber-100   text-amber-700   border-amber-200",
    "Blocked":        "bg-red-100     text-red-600     border-red-200",
    "Completed":      "bg-emerald-100 text-emerald-700 border-emerald-200",
    "On Hold":        "bg-slate-100   text-slate-600   border-slate-200",
    "Present":        "bg-emerald-100 text-emerald-700 border-emerald-200",
    "Absent":         "bg-red-100     text-red-600     border-red-200",
    "Late":           "bg-amber-100   text-amber-700   border-amber-200",
  };
  return m[s] ?? "bg-slate-100 text-slate-600 border-slate-200";
};

const priorityColor = (p = "") => {
  const m = {
    Critical: "bg-red-100 text-red-700 border-red-200",
    High:     "bg-orange-100 text-orange-700 border-orange-200",
    Medium:   "bg-amber-100 text-amber-700 border-amber-200",
    Low:      "bg-green-100 text-green-700 border-green-200",
  };
  return m[p] ?? "bg-slate-100 text-slate-500 border-slate-200";
};

const Badge = ({ children, className = "" }: any) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${className}`}>
    {children}
  </span>
);

const InfoRow = ({ icon: Icon, label, value }: any) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0">
      <div className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={12} className="text-teal-600" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
        <p className="text-xs font-semibold text-slate-700 break-words">{value}</p>
      </div>
    </div>
  );
};

const SectionCard = ({ title, icon: Icon, children, collapsible = false, accent = "teal" }: any) => {
  const [open, setOpen] = useState(true);
  const accents = {
    teal:    "bg-teal-50 border-teal-100 text-teal-600",
    blue:    "bg-blue-50 border-blue-100 text-blue-600",
    violet:  "bg-violet-50 border-violet-100 text-violet-600",
    amber:   "bg-amber-50 border-amber-100 text-amber-600",
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
    rose:    "bg-rose-50 border-rose-100 text-rose-600",
  };
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
      <div
        className={`flex items-center justify-between px-5 py-4 border-b border-slate-100 ${collapsible ? "cursor-pointer select-none" : ""}`}
        onClick={collapsible ? () => setOpen(p => !p) : undefined}
      >
        <div className="flex items-center gap-2.5">
          <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${accents[accent]}`}>
            <Icon size={13} />
          </div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">{title}</h3>
        </div>
        {collapsible && (open ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />)}
      </div>
      {open && <div className="p-5">{children}</div>}
    </div>
  );
};

const ProgressBar = ({ value, color = "teal" }: any) => {
  const colors = { teal: "bg-teal-500", blue: "bg-blue-500", emerald: "bg-emerald-500", amber: "bg-amber-500", red: "bg-red-500" };
  return (
    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${colors[color] ?? colors.teal}`} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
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
    <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-teal-500/20 border-t-teal-500 animate-spin" />
        <div className="absolute inset-2 rounded-full border-2 border-cyan-500/20 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Loading profile…</p>
    </div>
  );

  if (error && !emp) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
      <AlertCircle size={32} className="text-red-400" />
      <p className="text-sm font-semibold text-slate-500">Employee not found.</p>
      <Link to="/employees" className="text-xs text-teal-600 font-bold hover:underline">← Back to list</Link>
    </div>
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
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <Link to="/employees" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-teal-600 transition">
          <ArrowLeft size={13} /> Back to Employees
        </Link>
        <span className="text-xs font-black tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-500">
          Employee Profile
        </span>
        <div className="w-20" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* ── Hero Card ── */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Cover gradient */}
          <div className="h-24 bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 relative">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
          </div>

          <div className="px-6 pb-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10 mb-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                {profileImg ? (
                  <img src={profileImg} alt={fullName} className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-black text-2xl">
                    {initials}
                  </div>
                )}
                <span className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white ${emp.active ? "bg-emerald-500" : "bg-red-400"}`} />
              </div>

              {/* Name block */}
              <div className="flex-1 pt-2 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">{fullName}</h1>
                  <Badge className={emp.active ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-600 border-red-200"}>
                    {emp.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-teal-600">{emp.designation ?? emp.role_name ?? "—"}</p>
                <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-400 font-medium">
                  {emp.company_email && <span className="flex items-center gap-1"><Mail size={10} />{emp.company_email}</span>}
                  {emp.contact_number && <span className="flex items-center gap-1"><Phone size={10} />{emp.contact_number}</span>}
                  {emp.company_name && <span className="flex items-center gap-1"><Building2 size={10} />{emp.company_name}</span>}
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex gap-2 shrink-0 flex-wrap">
                {[
                  { label: "Joined",   value: emp.date_of_joining ?? "—" },
                  { label: "Role",     value: emp.role_name ?? "—" },
                  { label: "Reports To", value: emp.reporting_to ?? "—" },
                ].map(({ label, value }: any) => (
                  <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-center min-w-[90px]">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
                    <p className="text-[11px] font-black text-slate-700 leading-snug">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance mini-stats */}
            {emp.attendance_summary && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                {[
                  { label: "Present",    value: emp.attendance_summary.present,          color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
                  { label: "Absent",     value: emp.attendance_summary.absent,           color: "text-red-500    bg-red-50    border-red-100"    },
                  { label: "Late",       value: emp.attendance_summary.late,             color: "text-amber-600  bg-amber-50  border-amber-100"  },
                  { label: "Working Days",value: emp.attendance_summary.total_working_days, color: "text-blue-600  bg-blue-50   border-blue-100"  },
                  { label: "Avg Hours",  value: emp.attendance_summary.avg_hours_per_day, color: "text-teal-600  bg-teal-50   border-teal-100"  },
                ].map(({ label, value, color }: any) => (
                  <div key={label} className={`rounded-xl border px-3 py-2 ${color}`}>
                    <p className="text-[9px] font-black uppercase tracking-wider opacity-60 mb-0.5">{label}</p>
                    <p className="text-base font-black">{value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tab Bar */}
          <div className="border-t border-slate-100 flex overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }: any) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-[11px] font-bold whitespace-nowrap border-b-2 transition ${
                  tab === id
                    ? "border-teal-500 text-teal-600 bg-teal-50/40"
                    : "border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={11} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: OVERVIEW
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Personal */}
            <SectionCard title="Personal Info" icon={User} accent="teal">
              <InfoRow icon={Mail}     label="Personal Email"  value={emp.personal_email} />
              <InfoRow icon={Phone}    label="Contact"         value={emp.contact_number} />
              <InfoRow icon={Calendar} label="Date of Birth"   value={emp.date_of_birth} />
              <InfoRow icon={User}     label="Gender"          value={emp.gender ? emp.gender.charAt(0).toUpperCase() + emp.gender.slice(1) : null} />
            </SectionCard>

            {/* Work */}
            <SectionCard title="Work Details" icon={Briefcase} accent="blue">
              <InfoRow icon={Building2}  label="Company"         value={emp.company_name} />
              <InfoRow icon={Mail}       label="Company Email"   value={emp.company_email} />
              <InfoRow icon={Award}      label="Role"            value={emp.role_name} />
              <InfoRow icon={Briefcase}  label="Designation"     value={emp.designation} />
              <InfoRow icon={UserCheck}  label="Reporting To"    value={emp.reporting_to} />
              <InfoRow icon={Calendar}   label="Date of Joining" value={emp.date_of_joining} />
              <InfoRow icon={Calendar}   label="Probation End"   value={emp.probation_end} />
            </SectionCard>

            {/* Account */}
            <SectionCard title="Account Info" icon={ShieldCheck} accent="violet">
              <InfoRow icon={ShieldCheck} label="Status"   value={emp.active ? "Active" : "Inactive"} />
              <InfoRow icon={User}        label="Username" value={emp.username} />
              <InfoRow icon={Hash}        label="Employee ID" value={emp.id ? `EMP-${String(emp.id).padStart(5, "0")}` : null} />
              <InfoRow icon={Mail}        label="Email"    value={emp.company_email} />
            </SectionCard>

            {/* Emergency Contacts */}
            {emp.emergency_contacts?.length > 0 && (
              <div className="lg:col-span-3">
                <SectionCard title="Emergency Contacts" icon={AlertCircle} accent="rose">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {emp.emergency_contacts.map((ec, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                        <p className="text-xs font-black text-slate-800 mb-1">{ec.emergency_name}</p>
                        <Badge className="bg-rose-50 text-rose-600 border-rose-200">{ec.emergency_relation}</Badge>
                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1"><Phone size={10} />{ec.emergency_contact}</p>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {/* Nominees */}
            {emp.nominee_details?.length > 0 && (
              <div className="lg:col-span-3">
                <SectionCard title="Nominee Details" icon={Users} accent="amber">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {emp.nominee_details.map((nom, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                        <p className="text-xs font-black text-slate-800 mb-1">{nom.nominee_name}</p>
                        <Badge className="bg-amber-50 text-amber-700 border-amber-200">{nom.nominee_relation}</Badge>
                        <div className="mt-2 space-y-1">
                          <p className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={10} />DOB: {nom.nominee_dob}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1"><Phone size={10} />{nom.nominee_contact}</p>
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
              <SectionCard title="Leave Balance" icon={BarChart3} accent="emerald">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {emp.leave_balances.map((lb, i) => {
                    const pct = lb.total_days > 0 ? Math.round((lb.used_days / lb.total_days) * 100) : 0;
                    const remaining = lb.total_days - lb.used_days;
                    return (
                      <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{lb.code}</span>
                          <Badge className="bg-teal-50 text-teal-700 border-teal-200">{remaining} left</Badge>
                        </div>
                        <p className="text-xs font-bold text-slate-700 mb-2">{lb.leave_type_name}</p>
                        <ProgressBar value={pct} color={pct > 70 ? "red" : pct > 40 ? "amber" : "teal"} />
                        <div className="flex justify-between mt-1.5 text-[10px] text-slate-400 font-semibold">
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
              <SectionCard title="Leave Requests" icon={BookOpen} accent="blue">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100">
                        {["Leave Type", "From", "To", "Duration", "Reason", "Status"].map(h => (
                          <th key={h} className="text-left py-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {emp.leave_requests.map((lr, i) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 font-bold text-slate-700">{lr.leave_type_name}</td>
                          <td className="py-2.5 px-3 text-slate-500">{lr.from_date}</td>
                          <td className="py-2.5 px-3 text-slate-500">{lr.to_date ?? lr.from_date}</td>
                          <td className="py-2.5 px-3"><Badge className="bg-slate-100 text-slate-600 border-slate-200">{lr.duration}</Badge></td>
                          <td className="py-2.5 px-3 text-slate-500 max-w-[180px] truncate">{lr.reason}</td>
                          <td className="py-2.5 px-3"><Badge className={statusColor(lr.status)}>{lr.status}</Badge></td>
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
              <SectionCard title={`Attendance Summary — ${emp.attendance_summary.this_month}`} icon={Activity} accent="teal">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: "Present",      value: emp.attendance_summary.present,          color: "emerald" },
                    { label: "Absent",       value: emp.attendance_summary.absent,           color: "red"     },
                    { label: "Late",         value: emp.attendance_summary.late,             color: "amber"   },
                    { label: "Working Days", value: emp.attendance_summary.total_working_days,color: "blue"   },
                    { label: "Avg Hours",    value: emp.attendance_summary.avg_hours_per_day, color: "teal"   },
                  ].map(({ label, value, color }: any) => {
                    const cls = {
                      emerald: "from-emerald-50 to-emerald-100/50 text-emerald-700 border-emerald-200",
                      red:     "from-red-50     to-red-100/50     text-red-600     border-red-200",
                      amber:   "from-amber-50   to-amber-100/50   text-amber-700   border-amber-200",
                      blue:    "from-blue-50    to-blue-100/50    text-blue-700    border-blue-200",
                      teal:    "from-teal-50    to-teal-100/50    text-teal-700    border-teal-200",
                    }[color];
                    return (
                      <div key={label} className={`bg-gradient-to-br ${cls} border rounded-xl px-4 py-3`}>
                        <p className="text-[9px] font-black uppercase tracking-wider opacity-60 mb-0.5">{label}</p>
                        <p className="text-2xl font-black">{value}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Attendance rate bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                    <span>Attendance Rate</span>
                    <span className="text-teal-600">{Math.round((emp.attendance_summary.present / emp.attendance_summary.total_working_days) * 100)}%</span>
                  </div>
                  <ProgressBar value={(emp.attendance_summary.present / emp.attendance_summary.total_working_days) * 100} color="teal" />
                </div>
              </SectionCard>
            )}

            {/* Recent Attendance Table */}
            {emp.recent_attendance?.length > 0 && (
              <SectionCard title="Recent Attendance" icon={Timer} accent="blue">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100">
                        {["Date", "Check In", "Check Out", "Hours", "Status"].map(h => (
                          <th key={h} className="text-left py-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {emp.recent_attendance.map((a, i) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 font-bold text-slate-700">{a.date}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono">{a.check_in ?? "—"}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono">{a.check_out ?? "—"}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-700">{a.hours}</td>
                          <td className="py-2.5 px-3"><Badge className={statusColor(a.status)}>{a.status}</Badge></td>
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
          <SectionCard title="Assigned Projects" icon={FolderOpen} accent="violet">
            {emp.projects?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {emp.projects.map((p, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-4 hover:border-violet-200 transition">
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center">
                        <FolderOpen size={14} className="text-violet-600" />
                      </div>
                      <Badge className={statusColor(p.status)}>{p.status}</Badge>
                    </div>
                    <p className="text-sm font-black text-slate-800 mb-0.5">{p.project_name}</p>
                    <p className="text-[10px] text-violet-600 font-bold mb-2">Role: {p.role}</p>
                    <div className="space-y-1 text-[10px] text-slate-400 font-semibold">
                      <p className="flex items-center gap-1"><Building2 size={9} />Client: {p.client_name}</p>
                      <p className="flex items-center gap-1"><Calendar size={9} />{p.start_date} → {p.end_date}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-400 font-semibold text-center py-6">No projects assigned yet.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: TASKS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "tasks" && (
          <SectionCard title="Tasks" icon={Target} accent="blue">
            {emp.tasks?.length > 0 ? (
              <div className="space-y-3">
                {emp.tasks.map((t, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="text-xs font-black text-slate-800">{t.task_name}</p>
                        <p className="text-[10px] text-blue-500 font-bold mt-0.5">{t.project}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <Badge className={statusColor(t.status)}>{t.status}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <ProgressBar value={t.progress} color={t.progress === 100 ? "emerald" : t.status === "Blocked" ? "red" : "blue"} />
                      </div>
                      <span className="text-[10px] font-black text-slate-500 shrink-0">{t.progress}%</span>
                      <span className="text-[10px] text-slate-400 font-semibold shrink-0 flex items-center gap-0.5"><Calendar size={9} />{t.due_date}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-400 font-semibold text-center py-6">No tasks assigned yet.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: BUGS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "bugs" && (
          <SectionCard title="Bug Reports" icon={Bug} accent="rose">
            {emp.bugs?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {["Bug Title", "Project", "Priority", "Status"].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {emp.bugs.map((b, i) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-bold text-slate-700">{b.title}</td>
                        <td className="py-2.5 px-3 text-slate-500">{b.project}</td>
                        <td className="py-2.5 px-3"><Badge className={priorityColor(b.priority)}>{b.priority}</Badge></td>
                        <td className="py-2.5 px-3"><Badge className={statusColor(b.status)}>{b.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-xs text-slate-400 font-semibold text-center py-6">No bugs assigned.</p>}
          </SectionCard>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TAB: DOCUMENTS
        ══════════════════════════════════════════════════════════════════════ */}
        {tab === "documents" && emp.documents && (
          <div className="space-y-5">
            {/* File docs */}
            <SectionCard title="Uploaded Documents" icon={FileText} accent="teal">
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
                        ? "bg-white border-slate-200 hover:border-teal-300 hover:bg-teal-50/30 cursor-pointer"
                        : "bg-slate-50 border-slate-100 opacity-40 cursor-not-allowed"
                    } transition`}
                    onClick={() => emp.documents[key] && window.open(`${BACKEND_URL}/media/${emp.documents[key]}`, "_blank")}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${emp.documents[key] ? "bg-teal-50 border-teal-100" : "bg-slate-100 border-slate-200"}`}>
                      <FileText size={12} className={emp.documents[key] ? "text-teal-600" : "text-slate-400"} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-600">{label}</p>
                      <p className={`text-[9px] font-semibold ${emp.documents[key] ? "text-teal-500" : "text-slate-400"}`}>
                        {emp.documents[key] ? "Available" : "Not uploaded"}
                      </p>
                    </div>
                    {emp.documents[key] && <Download size={10} className="text-slate-300 ml-auto" />}
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* ID Numbers */}
            <SectionCard title="Identity & Compliance Numbers" icon={Hash} accent="violet">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "Insurance Number", value: emp.documents.insurance_number },
                  { label: "EPF Member ID",    value: emp.documents.epf_member       },
                  { label: "UAN",              value: emp.documents.uan              },
                ].map(({ label, value }: any) => (
                  <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">{label}</p>
                    <p className="text-xs font-black text-slate-800 font-mono">{value ?? <span className="text-slate-300">—</span>}</p>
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
          <SectionCard title="Bank Details" icon={Landmark} accent="emerald">
            {emp.bank_details?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {emp.bank_details.map((bank, i) => (
                  <div key={i} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5" />
                    <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-white/50">Bank</p>
                          <p className="text-sm font-black text-white">{bank.bank_name}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                          <CreditCard size={18} className="text-white/80" />
                        </div>
                      </div>

                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-0.5">Account Number</p>
                      <p className="text-base font-black font-mono tracking-widest text-white mb-4">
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
                            <p className="text-[8px] font-black uppercase tracking-widest text-white/40 mb-0.5">{label}</p>
                            <p className="text-[11px] font-bold text-white/80 capitalize">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-400 font-semibold text-center py-6">No bank details added.</p>}
          </SectionCard>
        )}

      </div>
    </div>
  );
};

export default EmployeeView;