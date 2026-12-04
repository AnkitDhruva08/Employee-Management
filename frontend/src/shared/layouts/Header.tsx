import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, KeyRound, LayoutDashboard, LogOut, Search, User } from "lucide-react";
import { fetchDashboardDetails, fetchUnreadNotifications, logout } from "@/shared/api";
import { BACKEND_URL } from "@/config";

/** Plain text from a string / element tree (pages sometimes pass styled titles). */
const titleText = (node: React.ReactNode): string => {
  const walk = (n: any): string => {
    if (n == null || typeof n === "boolean") return "";
    if (typeof n === "string" || typeof n === "number") return String(n);
    if (Array.isArray(n)) return n.map(walk).join("");
    if (React.isValidElement(n)) {
      const p = n.props as any;
      return walk(p.children ?? p.text ?? p.title);
    }
    return "";
  };
  return walk(node).replace(/[✦★•]/g, "").replace(/\s+/g, " ").trim();
};

// session-level cache so moving between pages doesn't refetch the header
let cachedUser: any = null;

export const clearHeaderCache = () => {
  cachedUser = null;
};

interface HeaderProps {
  title?: React.ReactNode;
  onOpenSearch?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onOpenSearch }) => {
  const [user, setUser] = useState<any>(cachedUser);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [menu, setMenu] = useState<"user" | "notif" | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!cachedUser) {
      fetchDashboardDetails(token)
        .then((d: any) => {
          cachedUser = d;
          setUser(d);
        })
        .catch(() => undefined);
    }
    fetchUnreadNotifications(token)
      .then((n: any) => setNotifications(Array.isArray(n) ? n : []))
      .catch(() => undefined);
  }, [token]);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const signOut = async () => {
    try {
      await logout(token);
    } catch {
      /* ignore */
    }
    localStorage.removeItem("token");
    clearHeaderCache();
    navigate("/login");
  };

  const employee = user?.employee_details?.[0];
  const name = user?.is_superuser
    ? user?.username || "Super user"
    : user?.is_company
      ? user?.company
      : `${employee?.first_name ?? ""} ${employee?.last_name ?? ""}`.trim() || user?.designation || user?.role || "User";
  const subtitle = user?.is_company ? "Company account" : employee?.designation || user?.role || "";
  const imgPath = user?.is_company
    ? user?.company_logo
    : user?.role_id === 1
      ? user?.admin_profile
      : user?.role_id === 2
        ? user?.hr_profile
        : employee?.profile_image;
  const img = imgPath ? `${BACKEND_URL}/media/${imgPath}` : null;

  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-ink-200/70 bg-white/85 px-4 backdrop-blur-md md:px-8">
      <div className="min-w-0 pl-12 md:pl-0">
        <p className="truncate text-[11px] font-semibold text-ink-400">{user?.is_company ? user?.company : user?.company_name || "EmployeeHub"}</p>
        <h1 className="truncate text-base font-bold text-ink-900">{titleText(title)}</h1>
      </div>

      <div ref={ref} className="flex items-center gap-2">
        {onOpenSearch && (
          <button
            onClick={onOpenSearch}
            className="hidden items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 py-2 pl-3 pr-2 text-sm text-ink-400 transition hover:border-brand-200 hover:bg-white md:flex"
          >
            <Search className="h-4 w-4" />
            <span className="w-40 text-left">Search or jump to…</span>
            <kbd className="rounded-md border border-ink-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-500">⌘K</kbd>
          </button>
        )}

        {/* notifications */}
        <div className="relative">
          <button
            onClick={() => setMenu(menu === "notif" ? null : "notif")}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-500 transition hover:bg-ink-100 hover:text-ink-900"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {notifications.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gradient px-1 text-[9px] font-bold text-white ring-2 ring-white">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
          </button>
          {menu === "notif" && (
            <div className="absolute right-0 mt-2 w-80 animate-fade-in-up overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
                <p className="text-sm font-semibold text-ink-900">Notifications</p>
                {notifications.length > 0 && <span className="badge-brand">{notifications.length} new</span>}
              </div>
              <ul className="max-h-72 divide-y divide-ink-100 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link to={`/notification/${n.id}`} className="flex gap-3 px-4 py-3 text-sm text-ink-600 hover:bg-ink-50">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-aqua-500" />
                      <span className="line-clamp-2">{n.message}</span>
                    </Link>
                  </li>
                ))}
                {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-400">You're all caught up ✨</li>}
              </ul>
              <Link to="/notifications" className="block border-t border-ink-100 px-4 py-2.5 text-center text-xs font-semibold text-brand-700 hover:bg-brand-50">
                View all notifications
              </Link>
            </div>
          )}
        </div>

        {/* user */}
        <div className="relative">
          <button onClick={() => setMenu(menu === "user" ? null : "user")} className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-ink-100">
            {img ? (
              <img src={img} alt="" className="h-9 w-9 rounded-xl object-cover ring-1 ring-ink-200" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white">
                {(name || "U").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="hidden max-w-[140px] text-left sm:block">
              <span className="block truncate text-sm font-semibold leading-tight text-ink-900">{user ? name : "…"}</span>
              <span className="block truncate text-xs text-ink-500">{subtitle}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-ink-400 sm:block" />
          </button>
          {menu === "user" && (
            <div className="absolute right-0 mt-2 w-60 animate-fade-in-up rounded-2xl border border-ink-200 bg-white p-2 shadow-xl">
              <div className="border-b border-ink-100 px-3 pb-3 pt-2">
                <p className="truncate text-sm font-semibold text-ink-900">{name}</p>
                <p className="truncate text-xs text-ink-500">{user?.email}</p>
              </div>
              <div className="py-1.5">
                {[
                  { to: "/profile-page", label: "My profile", icon: User },
                  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
                  { to: "/reset", label: "Change password", icon: KeyRound },
                ].map((i) => (
                  <Link key={i.to} to={i.to} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-50 hover:text-ink-900">
                    <i.icon className="h-4 w-4 text-ink-400" /> {i.label}
                  </Link>
                ))}
              </div>
              <button onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg border-t border-ink-100 px-3 py-2 text-sm text-ink-600 hover:bg-red-50 hover:text-red-600">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
