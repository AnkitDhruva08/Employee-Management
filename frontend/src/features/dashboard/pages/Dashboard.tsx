// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  FaUsers, 
  FaClipboardList, 
  FaCalendarAlt, 
  FaProjectDiagram, 
  FaTasks, 
  FaSitemap, 
  FaExclamationTriangle, 
  FaBuilding, 
  FaSearch, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaExternalLinkAlt, 
  FaCheckCircle 
} from "react-icons/fa";
import { HiArrowRight } from "react-icons/hi2";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import { fetchDashboardLink, fetchDashboard } from "@/shared/api";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { BACKEND_URL } from "@/config";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

// ── Clean Minimalist Theme Config (Matching image_fe96bc.png) ──
const CARD_THEMES = [
  { border: "border-l-blue-600", iconText: "text-blue-600", iconBg: "bg-blue-50" },
  { border: "border-l-cyan-600", iconText: "text-cyan-600", iconBg: "bg-cyan-50" },
  { border: "border-l-emerald-600", iconText: "text-emerald-600", iconBg: "bg-emerald-50" },
  { border: "border-l-indigo-600", iconText: "text-indigo-600", iconBg: "bg-indigo-50" },
  { border: "border-l-sky-600", iconText: "text-sky-600", iconBg: "bg-sky-50" },
  { border: "border-l-purple-600", iconText: "text-purple-600", iconBg: "bg-purple-50" },
];

const getCardTheme = (index) => CARD_THEMES[index % CARD_THEMES.length];

const getStatusBadgeClasses = (teamSize) => {
  if (teamSize === 0) {
    return {
      text: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200/60",
      label: "No Employees",
      dot: "bg-red-500",
    };
  }
  if (teamSize < 5) {
    return {
      text: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200/60",
      label: "Small Team",
      dot: "bg-blue-500",
    };
  }
  return {
    text: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200/60",
    label: "Active",
    dot: "bg-emerald-500",
  };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  // ── LOADING VIEW FRAME ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-neutral-50/50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mt-2">Loading dashboard information...</p>
      </div>
    );
  }

  // ── ERROR VIEW FRAME ──
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-50/50 p-4">
        <div className="p-8 rounded-2xl text-center max-w-sm bg-white border border-red-100 shadow-sm">
          <FaExclamationTriangle className="text-red-500 text-4xl mx-auto mb-4" />
          <p className="text-sm font-semibold text-neutral-800 mb-1">Data Retrieval Failure</p>
          <p className="text-xs text-red-500 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  // ── EMPLOYEE PROFILE ROUTER CHECK VALIDATIONS ──
  if (roleId === 3 && quickLinks && !quickLinks.is_complete) {
    return (
      <div className="flex h-screen bg-neutral-50/50">
        <SidebarWrapper dashboardData={dashboardData} quickLinks={quickLinks} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Header title={<HeaderLabel text={HeaderTitle} />} />
          <div className="flex-1 flex items-center justify-center p-6 bg-neutral-50/50">
            <IncompleteProfileCard />
          </div>
        </main>
      </div>
    );
  }

  if (roleId === 3 && quickLinks && quickLinks.is_complete) {
    return (
      <div className="flex h-screen bg-neutral-50/50">
        <SidebarWrapper dashboardData={dashboardData} quickLinks={quickLinks} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Header title={<HeaderLabel text={HeaderTitle} />} />
          <div className="flex-1 flex items-center justify-center p-6 bg-neutral-50/50">
            <CompleteProfileCard />
          </div>
        </main>
      </div>
    );
  }

  // ── ARRAY ITERATION NORMALIZATION MAPPING ──
  let statCards: any[] = [];

  if (isSuperUser && dashboardData?.companies) {
    statCards = filteredAndSortedCompanies.map((company, index) => {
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
        theme: getCardTheme(index),
        url: `/company-details/${company.company_id}`,
      };
    });
  } else if ((isCompany || roleId === 1 || roleId === 2) && dashboardData) {
    const cards = [
      { id: "total-employees", label: "Total Employees", value: dashboardData.total_employees ?? 0, icon: FaUsers, url: "/employee-details" },
      { id: "total-leave", label: "Leave Requests", value: dashboardData.total_leave_requests ?? 0, icon: FaClipboardList, url: "/leave-table" },
      { id: "upcoming-events", label: "Upcoming Events", value: Array.isArray(dashboardData.upcoming_events) ? dashboardData.upcoming_events.length : 0, icon: FaCalendarAlt, url: "/events" },
      { id: "total-project", label: "Total Projects", value: quickLinks.total_projects ?? 0, icon: FaProjectDiagram, url: "/projects" },
      { id: "total-task", label: "Total Tasks", value: quickLinks.total_tasks ?? 0, icon: FaTasks, url: "/create-task" },
      { id: "departments", label: "Departments", value: Array.isArray(dashboardData.departments) ? dashboardData.departments.length : dashboardData.departments ?? 0, icon: FaSitemap, url: "/departments" },
    ];
    statCards = cards.map((c, i) => ({ ...c, theme: getCardTheme(i) }));
  }

  return (
    <div className="flex h-screen bg-neutral-50/50">
      {!isSuperUser && (
        <SidebarWrapper dashboardData={dashboardData} quickLinks={quickLinks} />
      )}

      <main className="flex-1 flex flex-col overflow-hidden">
        <Header title={<HeaderLabel text={HeaderTitle} />} />

        {/* Core Layout Main Frame */}
        <div className="p-6 overflow-y-auto flex-1 bg-neutral-50/50">
          
          {/* ── Superuser Configuration Board Controls ── */}
          {isSuperUser && (
            <div className="mb-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-black text-neutral-900 tracking-tight">
                    Company <span className="text-blue-600">Portfolio</span>
                  </h1>
                  <p className="text-xs font-medium text-neutral-500 mt-0.5">
                    Manage and monitor all enterprise client records securely
                  </p>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-white border border-neutral-200 shadow-sm">
                  <span className="text-xs font-bold text-neutral-500 mr-2">Total Workspace Accounts:</span>
                  <span className="font-black text-blue-600 text-sm">
                    {dashboardData?.companies?.length || 0} Companies
                  </span>
                </div>
              </div>

              {/* Utility Command Row Matrix Filter Box */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1 relative">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-3.5 h-3.5" />
                    <input
                      type="text"
                      placeholder="Search enterprise registers by legal name or domain..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-800 text-sm outline-none transition-all duration-200 placeholder-neutral-400 focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-700 text-sm font-medium outline-none transition-all duration-200 focus:border-blue-500/50 focus:bg-white"
                  >
                    <option value="name">Sort by Corporate Name</option>
                    <option value="size">Sort by Headcount Size</option>
                    <option value="recent">Sort by Creation Sequence</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ── Core Display Data Dashboard Grid System ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {statCards.length > 0 ? (
              statCards.map((card) =>
                isSuperUser ? (
                  <SuperuserCard key={card.id} card={card} />
                ) : (
                  <StatCard key={card.id} card={card} />
                )
              )
            ) : isSuperUser ? (
              <div className="col-span-full text-center py-16">
                <div className="p-10 rounded-2xl max-w-sm mx-auto bg-white border border-neutral-200 shadow-sm">
                  <FaBuilding className="mx-auto mb-3 text-neutral-300 text-4xl" />
                  <h3 className="text-sm font-bold text-neutral-800 mb-1">No Matching Companies</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Refine your filter query parameters and evaluate spelling constraints.
                  </p>
                </div>
              </div>
            ) : (
              <p className="col-span-full text-center text-xs font-semibold text-neutral-400 bg-white border border-dashed border-neutral-200 py-12 rounded-2xl shadow-sm">
                No organizational intelligence data clusters available.
              </p>
            )}
          </div>

          {/* ── Superuser Core KPI Breakdown Cards Matrix ── */}
          {isSuperUser && dashboardData?.companies && (
            <div className="mt-8 bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
                Global Platform Infrastructure Analytics Overview
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { value: dashboardData.companies.length, label: "Registered Accounts", color: "text-blue-600", bg: "bg-blue-50/50" },
                  { value: dashboardData.companies.filter((c) => c.team_size > 0).length, label: "Operational Hubs", color: "text-emerald-600", bg: "bg-emerald-50/50" },
                  { value: dashboardData.companies.reduce((s, c) => s + c.team_size, 0), label: "Managed Personnel", color: "text-cyan-600", bg: "bg-cyan-50/50" },
                  { value: dashboardData.companies.filter((c) => !c.company_logo).length, label: "Default Brandmarks", color: "text-neutral-500", bg: "bg-neutral-50" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`p-4 rounded-xl border border-neutral-100 flex flex-col justify-center ${stat.bg}`}
                  >
                    <div className={`text-2xl font-black ${stat.color}`}>
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-bold text-neutral-400 mt-1 tracking-tight leading-none">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// ── Shared Functional Subcomponent Interfaces ──

const HeaderLabel = ({ text }: any) => (
  <span className="text-base font-black tracking-tight text-blue-600">
    ✦ {text}
  </span>
);

const SidebarWrapper = ({ dashboardData, quickLinks }: any) => (
   <Sidebar quickLinks={quickLinks} />
);

// ── Clean & Bright White StatCard UI Variant ──
const StatCard = ({ card }: any) => {
  const Icon = card.icon;
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      to={card.url || "#"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`block rounded-xl p-5 bg-white border border-neutral-200 border-l-4 ${card.theme.border} transition-all duration-200 
        ${hovered ? "shadow-md -translate-y-0.5" : "shadow-sm translate-y-0"}
      `}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1">{card.label}</p>
          <p className="text-3xl font-black text-neutral-800 tracking-tight">{card.value}</p>
          
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600">
            <span>Explore Ledger</span>
            <HiArrowRight className={`w-3.5 h-3.5 transition-transform duration-200 ${hovered ? "translate-x-1" : "translate-x-0"}`} />
          </div>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.theme.iconBg} ${card.theme.iconText}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Link>
  );
};

const SuperuserCard = ({ card }: any) => {
  const [hovered, setHovered] = useState(false);
  const status = getStatusBadgeClasses(card.teamSize);

  return (
    <Link
      to={card.url || "#"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`block rounded-2xl bg-white border transition-all duration-300 overflow-hidden relative shadow-sm
        ${hovered ? "border-blue-400 shadow-md -translate-y-0.5" : "border-neutral-200 shadow-sm"}
      `}
    >
      <div className={`h-1 w-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-opacity duration-300 ${hovered ? "opacity-100" : "opacity-0"}`} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1 pr-2">
            {card.companyLogo ? (
              <img
                src={card.companyLogo}
                alt={`${card.companyName} business logomark`}
                className="w-11 h-11 rounded-xl object-contain bg-neutral-50 border border-neutral-200 p-1.5 flex-shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 bg-neutral-100 border border-neutral-200 text-neutral-700 shadow-sm">
                {card.companyName?.charAt(0)?.toUpperCase() || "?"}
              </div>
            )}
            <div className="truncate">
              <h2 className="font-bold text-neutral-800 text-sm leading-tight truncate">
                {card.companyName}
              </h2>
              <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${status.bg} ${status.text} ${status.border}`}>
                <span className={`w-1 h-1 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>
          </div>
          <FaExternalLinkAlt className={`w-3 h-3 flex-shrink-0 mt-1 transition-colors duration-200 ${hovered ? "text-blue-500" : "text-neutral-300"}`} />
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="rounded-xl p-2.5 text-center bg-blue-50/40 border border-blue-100/60">
            <div className="text-xl font-black text-blue-600">{card.teamSize}</div>
            <div className="text-[10px] font-bold text-neutral-400 uppercase mt-0.5 tracking-tight">Active Seats</div>
          </div>
          <div className="rounded-xl p-2.5 text-center bg-neutral-50 border border-neutral-200">
            <div className="text-xs font-bold text-neutral-700 h-7 flex items-center justify-center truncate px-1">{card.company_size}</div>
            <div className="text-[10px] font-bold text-neutral-400 uppercase mt-0.5 tracking-tight">Tier Scale</div>
          </div>
        </div>

        <div className="space-y-1.5 mb-4 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
            <FaEnvelope className="text-blue-500 flex-shrink-0 w-3 h-3" />
            <span className="truncate">{card.companyEmail}</span>
          </div>
          {card.contactNumber && card.contactNumber !== "Not provided" && (
            <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
              <FaPhone className="text-blue-500 flex-shrink-0 w-3 h-3" />
              <span className="truncate">{card.contactNumber}</span>
            </div>
          )}
          {card.address && card.address !== "Address not available" && (
            <div className="flex items-start gap-2 text-xs text-neutral-400 font-medium">
              <FaMapMarkerAlt className="text-blue-500 flex-shrink-0 w-3 h-3 mt-0.5" />
              <span className="line-clamp-1 flex-1">{card.address}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-xs font-bold transition-colors duration-200 ${hovered ? "text-blue-600" : "text-neutral-400"}`}>
            Manage Account
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-neutral-100 border border-neutral-200 text-neutral-500">
              ID: {card.company_id}
            </span>
            <HiArrowRight className={`w-4 h-4 transition-transform duration-200 ${hovered ? "text-blue-500 translate-x-0.5" : "text-slate-300"}`} />
          </div>
        </div>
      </div>
    </Link>
  );
};

const IncompleteProfileCard = () => (
  <div className="p-8 rounded-2xl text-center max-w-sm mx-auto bg-white border border-blue-100 shadow-sm">
    <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 bg-blue-50 border border-blue-100">
      <FaExclamationTriangle className="text-blue-500 text-2xl" />
    </div>
    <h2 className="text-lg font-black text-neutral-800 mb-1.5 tracking-tight">Profile Setup Required</h2>
    <p className="text-xs text-neutral-500 mb-5 leading-relaxed">
      To operationalize role-based directory features inside this architecture, please{" "}
      <Link to="/profile-page" className="font-bold text-blue-600 hover:underline">
        complete your employee profile file
      </Link>
      .
    </p>
    <div className="text-[10px] font-bold text-neutral-400 bg-neutral-50 border border-neutral-200 py-2 rounded-lg uppercase tracking-wider">
      Awaiting Verification Protocol
    </div>
  </div>
);

const CompleteProfileCard = () => (
  <div className="p-8 rounded-2xl text-center max-w-sm mx-auto bg-white border border-emerald-100 shadow-sm">
    <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 bg-emerald-50 border border-emerald-100">
      <FaCheckCircle className="text-emerald-500 text-2xl" />
    </div>
    <h2 className="text-lg font-black text-neutral-800 mb-1.5 tracking-tight">Identity Authorized</h2>
    <p className="text-xs text-neutral-500 leading-relaxed">
      Your employee credentials are fully validated. You have complete role-based permission schemas enabled for this workspace module.
    </p>
  </div>
);

export default Dashboard;