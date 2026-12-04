import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import * as LucideIcons from "lucide-react";
import {
  Menu,
  X,
  ChevronDown,
  Search,
  LogOut,
  Link as LinkIcon,
  Home,
  Users,
  UserCog,
  FileText,
  ShieldCheck,
  Calendar,
  CalendarCheck,
  Palmtree,
  Clock,
  CheckSquare,
  ClipboardList,
  Trello,
  FolderKanban,
  Bell,
  Settings,
  Bug,
  Wallet,
  Banknote,
  UserMinus,
  Building2,
  Star,
  Scale,
  MessageSquare,
  UserPlus,
  User,
} from "lucide-react";
import { logout } from "@/shared/api";
import BrandLogo from "@/shared/components/brand/BrandLogo";

// Backend sidebar links store react-icons (Font Awesome) names - map them to Lucide icons.
const iconMapping = {
  FaHome: Home,
  FaUsers: Users,
  FaUserAlt: Users,
  FaUserTag: UserCog,
  FaUser: User,
  FaUserPlus: UserPlus,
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
  FaCog: Settings,
  FaBug: Bug,
  FaMoneyCheckAlt: Wallet,
  FaMoneyBill: Banknote,
  FaBuilding: Building2,
  FaStar: Star,
  FaBalanceScale: Scale,
  FaSignOutAlt: LogOut,
  "fa-message": MessageSquare,
};

const resolveIcon = (name) => iconMapping[name] || LucideIcons[name] || LinkIcon;

const Sidebar = ({ quickLinks }: any) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await logout(token);
    } catch (err) {
      console.error("Logout failed:", err.message);
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const q = searchQuery.toLowerCase();
  const links = (quickLinks?.sidebar || []).filter(
    (link) =>
      link.name.toLowerCase().includes(q) ||
      (link.submenu && link.submenu.some((sub) => sub.name.toLowerCase().includes(q)))
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-5 left-4 z-50 p-2 rounded-xl bg-slate-900 text-white shadow-lg active:scale-95 transition"
        aria-label="Toggle navigation"
      >
        {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-slate-900 text-slate-300 select-none
          transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Brand */}
        <div className="h-20 flex items-center px-5 border-b border-white/5">
          <BrandLogo variant="dark" size="sm" to="/dashboard" />
        </div>

        <div className="flex-1 flex flex-col px-3 py-4 overflow-hidden">
          {/* Search */}
          <div className="relative mb-4 px-1 mt-8 md:mt-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search menu…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 bg-white/5 border border-white/10 rounded-xl transition focus:bg-white/10 focus:border-blue-500"
            />
          </div>

          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Menu</p>

          <ul className="flex-1 overflow-y-auto space-y-1 scrollbar-dark">
            {links.map((link, idx) => {
              const Icon = resolveIcon(link.icons);
              const isActive =
                location.pathname === link.path ||
                (link.path !== "/dashboard" && location.pathname.startsWith(`${link.path}/`));

              return (
                <li key={link.name || idx}>
                  <button
                    type="button"
                    onClick={() => {
                      if (link.submenu) {
                        setOpenSubmenu(openSubmenu === idx ? null : idx);
                      } else if (link.path) {
                        navigate(link.path);
                        setIsOpen(false);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group
                      ${
                        isActive
                          ? "bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/25"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? "text-white" : "text-slate-500 group-hover:text-blue-400"
                        }`}
                      />
                      <span className="truncate">{link.name}</span>
                    </span>
                    {link.submenu && (
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${openSubmenu === idx ? "rotate-180" : ""}`}
                      />
                    )}
                  </button>

                  {link.submenu && openSubmenu === idx && (
                    <ul className="ml-5 mt-1 mb-1 space-y-0.5 pl-3 border-l border-white/10">
                      {link.submenu.map((sub, subIdx) => {
                        const SubIcon = resolveIcon(sub.icons);
                        const active = location.pathname === sub.path;
                        return (
                          <li key={sub.name || subIdx}>
                            <Link
                              to={sub.path}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition
                                ${active ? "text-white bg-white/10 font-semibold" : "text-slate-400 hover:text-white hover:bg-white/5"}`}
                            >
                              <SubIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate flex-1">{sub.name}</span>
                              {sub.badge && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                                  {sub.badge}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}

            {links.length === 0 && searchQuery && (
              <li className="text-center py-6">
                <Search className="mx-auto text-slate-600 mb-2 w-5 h-5" />
                <p className="text-xs text-slate-500">No menu items match</p>
              </li>
            )}
          </ul>

          {/* Sign out */}
          <div className="mt-3 pt-3 border-t border-white/5">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="w-[18px] h-[18px]" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm md:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;
