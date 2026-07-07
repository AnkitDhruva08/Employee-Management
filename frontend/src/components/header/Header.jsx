import React, { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  logout,
  fetchUnreadNotifications,
  fetchDashboardDetails,
} from "../../utils/api";
import {
  LogOut,
  User,
  Settings,
  CreditCard,
  Bell,
} from "lucide-react";

const Header = ({ title }) => {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifError, setNotifError] = useState(null);

  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchEffects = async () => {
      try {
        const notifyData = await fetchUnreadNotifications(token);
        const dashData = await fetchDashboardDetails(token);
        setUserData(dashData);
        setNotifications(notifyData);
      } catch (err) {
        console.error("Fetch failed:", err.message);
        setNotifError("Couldn't load notifications");
        setError("Failed to load user info");
      }
    };
    fetchEffects();
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout(token);
      localStorage.removeItem("token");
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err.message);
    }
  };

  if (error) return <div className="text-red-500 text-xs text-center p-3 bg-white border-b border-neutral-200">{error}</div>;
  if (!userData) return <div className="text-blue-600 text-xs text-center p-3 bg-white border-b border-neutral-200">Syncing workspace...</div>;

  const role = userData?.role;
  const isCompany = userData?.is_company;
  const isSuperUser = userData?.is_superuser;
  const employee = userData?.employee_details?.[0];

  const displayName = isSuperUser
    ? userData?.username || "SuperUser"
    : userData?.role_id === 1
    ? userData?.designation || "Admin"
    : userData?.role_id === 2
    ? userData?.designation || "HR"
    : userData?.role_id === 3
    ? employee?.designation ||
      `${employee?.first_name || ""} ${employee?.last_name || ""}`.trim() ||
      "Employee"
    : isCompany
    ? userData?.company
    : "User";

  const email = userData?.email || "example@example.com";
  const firstLetter = displayName?.charAt(0)?.toUpperCase();

  const profileImagePath = userData?.is_company
    ? userData?.company_logo
    : userData?.role_id === 1
    ? userData?.admin_profile
    : userData?.role_id === 2
    ? userData?.hr_profile
    : userData?.employee_details?.[0]?.profile_image;

  const profileImageUrl = profileImagePath
    ? `http://localhost:8000/media/${profileImagePath}`
    : null;

  return (
    <div className="w-full h-20 bg-white border-b border-neutral-200/80 px-4 md:px-6 flex justify-between items-center z-20 relative box-border">

      {/* Page Title Indicator */}
      <div className="text-xs md:text-sm font-semibold text-blue-800 tracking-tight flex items-center gap-2 truncate max-w-full">
        <span className="text-blue-500 font-bold">✦</span>
        {title}
      </div>

      <div className="flex items-center gap-3.5">

        {/* 🔔 Notifications Button */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative p-2 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-blue-200 hover:bg-blue-50/30 transition-colors flex items-center justify-center group"
          >
            <Bell className="w-3.5 h-3.5 text-neutral-500 group-hover:text-blue-600 transition-colors" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-3.5 h-3.5 text-[8px] font-bold text-white bg-blue-600 rounded-full">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 p-3.5">
              <h4 className="text-[11px] font-bold text-neutral-400 mb-2.5 uppercase tracking-wider">
                Notifications
              </h4>
              {notifError ? (
                <p className="text-xs text-red-500">{notifError}</p>
              ) : notifications.length === 0 ? (
                <p className="text-xs text-neutral-400 py-1.5">No unread alerts logs.</p>
              ) : (
                <ul className="divide-y divide-neutral-100 max-h-48 overflow-y-auto pr-1">
                  {notifications.map((notif) => (
                    <li key={notif.id} className="py-2">
                      <Link
                        to={`/notification/${notif.id}`}
                        className="block w-full text-xs text-neutral-600 hover:text-blue-600 transition-colors line-clamp-2"
                      >
                        {notif.message}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 pt-2 border-t border-neutral-100 flex justify-end">
                <Link
                  to="/notifications"
                  className="text-[10px] text-blue-600 hover:text-blue-700 transition-colors font-bold uppercase tracking-wide"
                >
                  View All Notifications →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* 👤 User Cluster */}
        <div className="relative" ref={dropdownRef}>
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => setShowDropdown((prev) => !prev)}
          >
            <div className="text-right hidden sm:block max-w-[130px]">
              <h4 className="font-semibold text-neutral-800 text-xs leading-tight truncate group-hover:text-blue-600 transition-colors">
                {displayName}
              </h4>
              <p className="text-[10px] text-neutral-400 truncate mt-0.5 font-medium group-hover:text-blue-500 transition-colors">{role}</p>
            </div>

            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="Profile Avatar"
                className="w-7 h-7 rounded-lg object-cover border border-neutral-200 group-hover:border-blue-500/50 transition-colors"
              />
            ) : (
              <div className="w-7 h-7 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center text-xs font-bold border border-blue-100 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
                {firstLetter}
              </div>
            )}
          </div>

          {/* Context Dropdown Menu */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 p-2.5">
              {isSuperUser ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" /> Disconnect Session
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-2.5 mb-2 p-1.5 border-b border-neutral-100">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 truncate">{displayName}</p>
                      <p className="text-[10px] text-neutral-400 truncate mt-0.5">{email}</p>
                    </div>
                  </div>

                  <div className="space-y-0.5 pb-2 border-b border-neutral-100">
                    <DropdownItem icon={<User className="w-3.5 h-3.5" />} label="View Profile" path="/profile-page" />
                    <DropdownItem icon={<Settings className="w-3.5 h-3.5" />} label="Settings Configuration" path="/reset" />
                    <DropdownItem icon={<CreditCard className="w-3.5 h-3.5" />} label="Main Workspace" path="/dashboard" />
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-2.5 py-1.5 text-xs font-medium text-neutral-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

const DropdownItem = ({ icon, label, path }) => (
  <Link
    to={path || "#"}
    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-neutral-600 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium group"
  >
    <div className="text-neutral-400 group-hover:text-blue-500 transition-colors">
      {icon}
    </div>
    <span>{label}</span>
  </Link>
);

export default Header;