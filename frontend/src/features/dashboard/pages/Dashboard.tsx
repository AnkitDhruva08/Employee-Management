// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Users,
  ClipboardList,
  CalendarDays,
  FolderKanban,
  ListChecks,
  Network,
  AlertTriangle,
  Building2,
  Search,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  UserPlus,
  CalendarPlus,
} from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, StatCard, Card, EmptyState, PageLoader } from "@/shared/components/ui";
import { fetchDashboardLink, fetchDashboard, fetchDashboardDetails } from "@/shared/api";

import { BACKEND_URL } from "@/config";

// Chart palette from DESIGN.md, in order.
const CHART_COLORS = ["#2F44F2", "#0EAEB3", "#8B5CF6", "#F59E0B", "#10B981", "#EF4444"];
const TONES = ["brand", "aqua", "violet", "amber", "green", "red"];

const getTeamBadge = (teamSize) => {
  if (teamSize === 0) return { cls: "badge-red", label: "No employees" };
  if (teamSize < 5) return { cls: "badge-brand", label: "Small team" };
  return { cls: "badge-green", label: "Active" };
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState("");
  const [companyName, setCompanyName] = useState("");

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";
  const baseUrl = `${BACKEND_URL}`;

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

  const fetchLinks = async ({ token, isSuperUser, setQuickLinks, setDashboardData, setLoading, navigate }: any) => {
    setLoading(true);
    try {
      if (!isSuperUser) {
        const links = await fetchDashboardLink(token);
        setQuickLinks(links.data || links);
      }
      const empDashboard = await fetchDashboard(token);
      setDashboardData(empDashboard);
    } catch (err) {
      if (err?.response?.status === 401 || err?.message?.includes("401")) {
        localStorage.removeItem("token");
        sessionStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const safeSet = (setter) => (data) => { if (isMounted) setter(data); };
    fetchLinks({
      token, isSuperUser,
      setQuickLinks: safeSet(setQuickLinks),
      setDashboardData: safeSet(setDashboardData),
      setLoading: safeSet(setLoading),
      navigate,
    });
    return () => { isMounted = false; };
  }, [token, isSuperUser, navigate]);

  // Only used to personalise the welcome banner; failures are harmless.
  useEffect(() => {
    let isMounted = true;
    fetchDashboardDetails(token)
      .then((d: any) => {
        if (!isMounted) return;
        const u = d?.user;
        const emp = d?.employee;
        setDisplayName(
          u?.is_superuser
            ? u?.username || ""
            : u?.is_company
            ? u?.company || ""
            : emp?.first_name || ""
        );
        setCompanyName(u?.is_company ? u?.company || "" : u?.company_name || "");
      })
      .catch(() => undefined);
    return () => { isMounted = false; };
  }, [token]);

  const filteredAndSortedCompanies =
    isSuperUser && dashboardData?.companies
      ? dashboardData.companies
          .filter(
            (c) =>
              c.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.company_email?.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .sort((a, b) => {
            if (sortBy === "name") return a.company_name?.localeCompare(b.company_name);
            if (sortBy === "size") return b.team_size - a.team_size;
            if (sortBy === "recent") return b.id - a.id;
            return 0;
          })
      : [];

  // ── LOADING ──
  if (loading) {
    return (
      <AppShell title={HeaderTitle} quickLinks={quickLinks}>
        <PageLoader label="Loading dashboard…" />
      </AppShell>
    );
  }

  // ── ERROR ──
  if (error) {
    return (
      <AppShell title={HeaderTitle} quickLinks={quickLinks}>
        <Card>
          <EmptyState icon={AlertTriangle} title="Couldn't load the dashboard" description={error} />
        </Card>
      </AppShell>
    );
  }

  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const welcomeBanner = (
    <div className="surface-hero mb-6 rounded-3xl p-8 md:p-10">
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="eyebrow !text-aqua-300">{today}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
            {greeting()}{displayName ? `, ${displayName}` : ""}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-300">
            {companyName ? `Here's what's happening at ${companyName} today.` : "Here's what's happening in your workspace today."}
          </p>
        </div>
        {!isSuperUser && (
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/work" className="btn-primary">
              <Briefcase className="h-4 w-4" /> Your work
            </Link>
            {roleId === 3 ? (
              <Link to="/leave-details" className="btn-secondary">
                <CalendarPlus className="h-4 w-4" /> Apply leave
              </Link>
            ) : (
              <Link to="/add-employees" className="btn-secondary">
                <UserPlus className="h-4 w-4" /> Add employee
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // ── EMPLOYEE PROFILE CHECK ──
  if (roleId === 3 && quickLinks && !quickLinks.is_complete) {
    return (
      <AppShell title={HeaderTitle} quickLinks={quickLinks}>
        {welcomeBanner}
        <IncompleteProfileCard />
      </AppShell>
    );
  }

  if (roleId === 3 && quickLinks && quickLinks.is_complete) {
    return (
      <AppShell title={HeaderTitle} quickLinks={quickLinks}>
        {welcomeBanner}
        <CompleteProfileCard />
      </AppShell>
    );
  }

  // ── ARRAY ITERATION NORMALIZATION MAPPING ──
  let statCards: any[] = [];

  if (isSuperUser && dashboardData?.companies) {
    statCards = filteredAndSortedCompanies.map((company) => {
      const companyLogoUrl = company.company_logo
        ? company.company_logo.startsWith("http")
          ? company.company_logo
          : `${baseUrl}${company.company_logo}`
        : null;
      const addressParts = [
        company.address?.street_address,
        company.address?.city,
        company.address?.state_province,
        company.address?.zip_code,
        company.address?.country,
      ].filter(Boolean);
      return {
        id: company.company_id,
        company_id: company.company_id,
        companyName: company.company_name,
        teamSize: company.team_size,
        companyEmail: company.company_email || "Email not available",
        contactNumber: company.contact_number || "Not provided",
        company_size: company.company_size || "Unknown",
        companyLogo: companyLogoUrl,
        address: addressParts.length > 0 ? addressParts.join(", ") : "Address not available",
        url: `/company-details/${company.company_id}`,
      };
    });
  } else if ((isCompany || roleId === 1 || roleId === 2) && dashboardData) {
    statCards = [
      { id: "total-employees", label: "Total employees", value: dashboardData.total_employees ?? 0, icon: Users, url: "/employee-details" },
      { id: "total-leave", label: "Leave requests", value: dashboardData.total_leave_requests ?? 0, icon: ClipboardList, url: "/leave-table" },
      { id: "upcoming-events", label: "Upcoming events", value: Array.isArray(dashboardData.upcoming_events) ? dashboardData.upcoming_events.length : 0, icon: CalendarDays, url: "/events" },
      { id: "total-project", label: "Total projects", value: quickLinks.total_projects ?? 0, icon: FolderKanban, url: "/projects" },
      { id: "total-task", label: "Total tasks", value: quickLinks.total_tasks ?? 0, icon: ListChecks, url: "/create-task" },
      { id: "departments", label: "Departments", value: Array.isArray(dashboardData.departments) ? dashboardData.departments.length : dashboardData.departments ?? 0, icon: Network, url: "/departments" },
    ].map((c, i) => ({ ...c, tone: TONES[i % TONES.length], color: CHART_COLORS[i % CHART_COLORS.length] }));
  }

  const maxValue = Math.max(1, ...statCards.map((c) => Number(c.value) || 0));

  return (
    <AppShell title={HeaderTitle} quickLinks={quickLinks}>
      {welcomeBanner}

      {/* ── Superuser portfolio ── */}
      {isSuperUser && (
        <>
          <PageHeader
            eyebrow="Platform"
            title="Company portfolio"
            description="Manage and monitor every company on the platform."
          />

          {dashboardData?.companies && (
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Registered accounts" value={dashboardData.companies.length} icon={Building2} tone="brand" />
              <StatCard label="Operational hubs" value={dashboardData.companies.filter((c) => c.team_size > 0).length} icon={CheckCircle2} tone="green" />
              <StatCard label="Managed personnel" value={dashboardData.companies.reduce((s, c) => s + c.team_size, 0)} icon={Users} tone="aqua" />
              <StatCard label="Default brandmarks" value={dashboardData.companies.filter((c) => !c.company_logo).length} icon={Briefcase} tone="ink" />
            </div>
          )}

          <div className="card mb-6 flex flex-col gap-3 p-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder="Search companies by name or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="form-input md:w-60">
              <option value="name">Sort by name</option>
              <option value="size">Sort by headcount</option>
              <option value="recent">Sort by newest</option>
            </select>
          </div>

          {statCards.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {statCards.map((card) => (
                <SuperuserCard key={card.id} card={card} />
              ))}
            </div>
          ) : (
            <Card>
              <EmptyState icon={Building2} title="No matching companies" description="Try a different search term." />
            </Card>
          )}
        </>
      )}

      {/* ── Admin / HR / Company ── */}
      {!isSuperUser && (
        statCards.length > 0 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {statCards.map((card) => (
                <StatCard
                  key={card.id}
                  label={card.label}
                  value={card.value}
                  icon={card.icon}
                  tone={card.tone}
                  hint="View details"
                  onClick={() => navigate(card.url)}
                />
              ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <Card title="Workspace overview" description="Relative size of each area" className="lg:col-span-2">
                <ul className="space-y-4">
                  {statCards.map((card) => (
                    <li key={card.id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="font-medium text-ink-700">{card.label}</span>
                        <span className="font-semibold text-ink-900">{card.value}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(2, ((Number(card.value) || 0) / maxValue) * 100)}%`, backgroundColor: card.color }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title="Quick links">
                <ul className="-my-2 divide-y divide-ink-100">
                  {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <li key={card.id}>
                        <Link to={card.url} className="group flex items-center gap-3 py-3 text-sm font-medium text-ink-700 hover:text-brand-700">
                          <Icon className="h-4 w-4 text-ink-400 group-hover:text-brand-600" />
                          <span className="flex-1">{card.label}</span>
                          <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </div>
          </>
        ) : (
          <Card>
            <EmptyState icon={Building2} title="No data yet" description="Workspace metrics will appear here once there is activity." />
          </Card>
        )
      )}
    </AppShell>
  );
};

const SuperuserCard = ({ card }: any) => {
  const status = getTeamBadge(card.teamSize);

  return (
    <Link to={card.url || "#"} className="card-hover group block overflow-hidden p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {card.companyLogo ? (
            <img
              src={card.companyLogo}
              alt={`${card.companyName} logo`}
              className="h-11 w-11 shrink-0 rounded-xl border border-ink-200 bg-ink-50 object-contain p-1.5"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white">
              {card.companyName?.charAt(0)?.toUpperCase() || "?"}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-ink-900">{card.companyName}</h2>
            <span className={`${status.cls} mt-1`}>{status.label}</span>
          </div>
        </div>
        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-2.5 text-center">
          <div className="text-xl font-bold text-brand-700">{card.teamSize}</div>
          <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-500">Active seats</div>
        </div>
        <div className="rounded-xl border border-ink-200 bg-ink-50 p-2.5 text-center">
          <div className="flex h-7 items-center justify-center truncate px-1 text-xs font-semibold text-ink-700">{card.company_size}</div>
          <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-500">Size</div>
        </div>
      </div>

      <div className="space-y-1.5 border-t border-ink-100 pt-4">
        <div className="flex items-center gap-2 text-xs text-ink-600">
          <Mail className="h-3.5 w-3.5 shrink-0 text-ink-400" />
          <span className="truncate">{card.companyEmail}</span>
        </div>
        {card.contactNumber && card.contactNumber !== "Not provided" && (
          <div className="flex items-center gap-2 text-xs text-ink-600">
            <Phone className="h-3.5 w-3.5 shrink-0 text-ink-400" />
            <span className="truncate">{card.contactNumber}</span>
          </div>
        )}
        {card.address && card.address !== "Address not available" && (
          <div className="flex items-start gap-2 text-xs text-ink-500">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
            <span className="line-clamp-1 flex-1">{card.address}</span>
          </div>
        )}
      </div>
    </Link>
  );
};

const IncompleteProfileCard = () => (
  <Card>
    <EmptyState
      icon={AlertTriangle}
      title="Complete your profile"
      description="Finish setting up your employee profile to unlock the rest of your workspace."
      action={
        <Link to="/profile-page" className="btn-primary">
          Complete profile
        </Link>
      }
    />
  </Card>
);

const CompleteProfileCard = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard label="Profile" value="Complete" icon={CheckCircle2} tone="green" hint="Your employee details are verified" />
    <Link to="/work" className="block">
      <StatCard label="Your work" value="Open" icon={Briefcase} tone="brand" hint="Issues and boards assigned to you" />
    </Link>
    <Link to="/leave-details" className="block">
      <StatCard label="Leave" value="Apply" icon={CalendarPlus} tone="aqua" hint="Request time off" />
    </Link>
  </div>
);

export default Dashboard;
