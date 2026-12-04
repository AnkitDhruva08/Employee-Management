import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as LucideIcons from "lucide-react";
import {
  Banknote,
  Bell,
  Building2,
  Calendar,
  CalendarCheck,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  Clock,
  FileText,
  FolderKanban,
  Home,
  LayoutDashboard,
  Link as LinkIcon,
  LogOut,
  Menu,
  MessageSquare,
  Palmtree,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trello,
  User,
  UserCog,
  UserMinus,
  UserPlus,
  Users,
  Wallet,
  X,
  Bug,
} from "lucide-react";
import { fetchDashboardLink, logout } from "@/shared/api";
import BrandLogo from "@/shared/components/brand/BrandLogo";
import { clearHeaderCache } from "./Header";

// Backend sidebar links store react-icons (Font Awesome) names; map them to Lucide icons.
const ICONS: Record<string, React.ElementType> = {
  FaHome: Home,
  FaUsers: Users,
  FaUserAlt: Users,
  FaUserTag: UserCog,
  FaUser: User,
  FaUserPlus: CalendarCheck,
  FaUserMinus: UserMinus,
  FaUserShield: ShieldCheck,
  FaFileAlt: FileText,
  FaCalendarAlt: Calendar,
  FaCalendarCheck: CalendarCheck,
  FaUmbrellaBeach: Palmtree,
  FaCcDiscover: Palmtree,
  FaClock: Clock,
  FaTasks: CheckSquare,
  FaClipboardList: ClipboardList,
  FaTrello: Trello,
  FaProjectDiagram: FolderKanban,
  FaBell: Bell,
  FaCog: ShieldCheck,
  FaBug: Bug,
  FaMoneyCheckAlt: Wallet,
  FaMoneyBill: Banknote,
  FaBuilding: Building2,
  FaStar: Star,
  FaBalanceScale: Scale,
  FaSignOutAlt: LogOut,
  "fa-message": MessageSquare,
};
const resolveIcon = (name: string): React.ElementType => ICONS[name] || (LucideIcons as any)[name] || LinkIcon;

// Legacy task / kanban / bug pages are superseded by the Work module (/work).
const HIDDEN_PATHS = ["/task-dashboard", "/create-task", "/projects", "/bugs-reportes", "/employee-task-today", "/logout"];

const WORK_LINKS = [
  { name: "Your work", path: "/work", icon: LayoutDashboard, exact: true },
  { name: "Projects", path: "/work/projects", icon: FolderKanban },
];

let cachedLinks: any = null;
export const clearSidebarCache = () => {
  cachedLinks = null;
};

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
}

/** One nav row. Signature: an aqua indicator bar + soft cobalt wash when active. */
const NavItem: React.FC<NavItemProps> = ({ to, icon: Icon, label, active, onClick, trailing }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-150 ${
      active ? "bg-white/[0.07] font-semibold text-white" : "text-ink-400 hover:bg-white/[0.04] hover:text-ink-100"
    }`}
  >
    {active && <span className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-gradient-to-b from-aqua-300 to-brand-500" />}
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
        active ? "bg-brand-gradient text-white shadow-glow" : "text-ink-500 group-hover:text-aqua-300"
      }`}
    >
      <Icon className="h-4 w-4" />
    </span>
    <span className="flex-1 truncate">{label}</span>
    {trailing}
  </Link>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mb-1.5 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-600 first:mt-0">{children}</p>
);

const Sidebar: React.FC<{ quickLinks?: any; dashboardData?: unknown }> = ({ quickLinks: provided }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [links, setLinks] = useState<any>(provided?.sidebar ? provided : cachedLinks);

  useEffect(() => {
    if (provided?.sidebar) {
      cachedLinks = provided;
      setLinks(provided);
      return;
    }
    if (cachedLinks) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    fetchDashboardLink(token)
      .then((l: any) => {
        cachedLinks = l;
        setLinks(l);
      })
      .catch(() => undefined);
  }, [provided]);

  const signOut = async () => {
    try {
      await logout(localStorage.getItem("token"));
    } catch {
      /* ignore */
    }
    localStorage.removeItem("token");
    clearSidebarCache();
    clearHeaderCache();
    navigate("/login");
  };

  const needle = q.toLowerCase();
  const all: any[] = (links?.sidebar || []).filter((l: any) => !HIDDEN_PATHS.includes(l.path));
  const home = all.find((l) => l.path === "/dashboard");
  const people = all.filter(
    (l) => l !== home && (l.name.toLowerCase().includes(needle) || l.submenu?.some((s: any) => s.name.toLowerCase().includes(needle))),
  );
  const work = WORK_LINKS.filter((l) => l.name.toLowerCase().includes(needle));
  const isActive = (path: string, exact = false) =>
    exact || path === "/dashboard" ? pathname === path : pathname === path || pathname.startsWith(`${path}/`);
  const close = () => setOpen(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed left-4 top-3.5 z-50 rounded-xl bg-ink-950 p-2 text-white shadow-lg md:hidden"
        aria-label="Toggle navigation"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] select-none flex-col bg-ink-950 text-ink-300 transition-transform duration-300 md:static md:h-screen md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(400px_200px_at_0%_0%,rgb(47_68_242/0.35),transparent)]" />

        <div className="relative flex h-16 items-center px-5">
          <BrandLogo variant="dark" size="sm" to="/dashboard" />
        </div>

        <div className="relative px-4 pb-3 pt-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter menu"
              className="w-full rounded-xl border border-white/[0.06] bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-ink-100 placeholder-ink-500 transition focus:border-brand-500 focus:bg-white/[0.07] focus:ring-0"
            />
          </div>
        </div>

        <nav className="scrollbar-dark relative flex-1 overflow-y-auto px-4 pb-4">
          {home && !needle && (
            <ul className="space-y-0.5">
              <li>
                <NavItem to="/dashboard" icon={Home} label="Home" active={isActive("/dashboard")} onClick={close} />
              </li>
            </ul>
          )}

          {work.length > 0 && (
            <>
              <SectionLabel>Work</SectionLabel>
              <ul className="space-y-0.5">
                {work.map((w) => (
                  <li key={w.path}>
                    <NavItem to={w.path} icon={w.icon} label={w.name} active={isActive(w.path, w.exact)} onClick={close} />
                  </li>
                ))}
              </ul>
            </>
          )}

          {people.length > 0 && <SectionLabel>People &amp; HR</SectionLabel>}
          <ul className="space-y-0.5">
            {!links && [0, 1, 2, 3, 4].map((i) => <li key={i} className="mx-1 my-1.5 h-8 animate-pulse rounded-xl bg-white/[0.04]" />)}
            {people.map((l: any) =>
              l.submenu ? (
                <li key={l.name}>
                  <button
                    onClick={() => setSubmenu(submenu === l.name ? null : l.name)}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-400 transition hover:bg-white/[0.04] hover:text-ink-100"
                  >
                    {React.createElement(resolveIcon(l.icons), { className: "h-4 w-4 mx-1.5 text-ink-500 group-hover:text-aqua-300" })}
                    <span className="flex-1 truncate text-left">{l.name}</span>
                    <ChevronDown className={`h-4 w-4 transition ${submenu === l.name ? "rotate-180" : ""}`} />
                  </button>
                  {submenu === l.name && (
                    <ul className="mb-1 ml-6 mt-0.5 space-y-0.5 border-l border-white/[0.08] pl-3">
                      {l.submenu.map((s: any) => (
                        <li key={s.name}>
                          <Link
                            to={s.path}
                            onClick={close}
                            className={`block rounded-lg px-2.5 py-1.5 text-xs transition ${isActive(s.path) ? "bg-white/[0.07] font-semibold text-white" : "text-ink-400 hover:text-white"}`}
                          >
                            {s.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={l.name}>
                  <NavItem to={l.path} icon={resolveIcon(l.icons)} label={l.name} active={isActive(l.path)} onClick={close} />
                </li>
              ),
            )}
            {needle && people.length === 0 && work.length === 0 && <li className="px-3 py-6 text-center text-xs text-ink-500">No menu items match “{q}”</li>}
          </ul>
        </nav>

        <div className="relative border-t border-white/[0.06] p-4">
          <div className="mb-3 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-brand-600/25 to-aqua-500/10 p-3.5">
            <p className="text-xs font-semibold text-white">Need help?</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400">Check notifications for approvals and updates from your team.</p>
            <Link to="/notifications" onClick={close} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-aqua-300 hover:text-aqua-200">
              Open inbox →
            </Link>
          </div>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="mx-1.5 h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {open && <div onClick={close} className="fixed inset-0 z-30 bg-ink-950/50 backdrop-blur-sm md:hidden" />}
    </>
  );
};

export default Sidebar;
