import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  Search,
  LogOut,
  Link as LinkIcon,
  // Import the crisp Lucide equivalents for your backend strings
  Home,
  Users,
  FileText,
  ShieldAlert,
  Calendar,
  Palmtree,
  Clock,
  CheckSquare,
  Trello,
  FolderKanban 
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { logout } from '../../utils/api';
import CompanyLogo from '../CompanyLogo';

// A local dictionary to transform backend FontAwesome strings into clean Lucide Components
const iconMapping = {
  "FaHome": Home,
  "FaUsers": Users,
  "FaFileAlt": FileText,
  "FaUserShield": ShieldAlert,
  "FaCalendarAlt": Calendar,
  "FaCcDiscover": Palmtree, 
  "FaClock": Clock,
  "FaTasks": CheckSquare,
  "FaTrello": Trello,
  "FaProjectDiagram": FolderKanban
};

const Sidebar = ({ quickLinks, logoPath, companyName }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      await logout(token);
      localStorage.removeItem('token');
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err.message);
    }
  };

  const toggleSubmenu = (index) => {
    setOpenSubmenu(openSubmenu === index ? null : index);
  };

  const filteredSidebarLinks = (quickLinks?.sidebar || []).filter(
    (link) =>
      link.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (link.submenu &&
        link.submenu.some((sub) =>
          sub.name.toLowerCase().includes(searchQuery.toLowerCase())
        ))
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="md:hidden fixed top-3 left-4 z-50 flex items-center h-8">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg text-neutral-600 bg-white hover:text-blue-600 border border-neutral-200 transition-all duration-150 active:scale-95 flex items-center justify-center shadow-sm"
        >
          {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <div
        className={`fixed top-0 bottom-0 left-0 z-40 w-60 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen flex flex-col bg-white border-r border-neutral-200 select-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand Header */}
        <div className="h-20 border-b border-neutral-100 flex items-center px-4 bg-neutral-50/50">
          <div className="flex items-center h-full">
            <img
              src="/Atlantick-Logo.png"
              alt="Company Logo"
              className="h-16 w-auto object-contain"
            />
          </div>
        </div>

        {/* Inner Content Navigation */}
        <div className="flex-1 flex flex-col p-4 overflow-hidden">

          {/* Search Input Block */}
          <div className="relative mb-4 mt-10 md:mt-0">
            <input
              type="text"
              placeholder="Search navigation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-sm text-neutral-800 placeholder-neutral-400 bg-neutral-50 border border-neutral-200 rounded-lg outline-none transition-all duration-150 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
          </div>

          {/* Nav Links Loop */}
          <ul className="flex-1 overflow-y-auto space-y-1 pr-0.5 scrollbar-none">
            {filteredSidebarLinks.map((link, idx) => {
              // Priority fallback resolving: 1. Custom Mapper -> 2. Direct Lucide Name check -> 3. Standard Link Icon
              const Icon = iconMapping[link.icons] || LucideIcons[link.icons] || LinkIcon;
              const isActive = location.pathname === link.path;
              const isHovered = hoveredItem === idx;

              return (
                <li key={link.name || idx} className="relative">
                  <div
                    onClick={() => {
                      if (link.submenu) {
                        toggleSubmenu(idx);
                      } else if (link.path) {
                        navigate(link.path);
                        setIsOpen(false);
                      }
                    }}
                    onMouseEnter={() => setHoveredItem(idx)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 text-md group relative border
                      ${isActive
                        ? 'bg-blue-50 border-blue-100 text-blue-700 font-semibold'
                        : isHovered
                          ? 'bg-blue-50/50 border-blue-50 text-blue-600 font-medium'
                          : 'bg-transparent border-transparent text-neutral-500 hover:text-blue-600'
                      }
                    `}
                  >
                    {/* Active Track Accent Line */}
                    {isActive && (
                      <div className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-blue-500" />
                    )}

                    <div className="flex items-center gap-3 pl-0.5">
                      <div
                        className={`w-5 h-5 flex items-center justify-center flex-shrink-0 transition-all duration-150
                          ${isActive || isHovered ? 'text-blue-700' : 'text-neutral-400 group-hover:text-blue-600'}
                        `}
                      >
                        <Icon className="w-4 h-4 stroke-[2]" />
                      </div>
                      <span className="transition-colors duration-150">{link.name}</span>
                    </div>

                    {link.submenu && (
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 text-neutral-400 group-hover:text-blue-600
                          ${openSubmenu === idx ? 'rotate-180' : 'rotate-0'}
                        `}
                      />
                    )}
                  </div>

                  {/* Submenu Tree */}
                  {link.submenu && openSubmenu === idx && (
                    <ul className="ml-5 mt-1 mb-1 space-y-1 pl-2 border-l border-neutral-200">
                      {link.submenu.map((subLink, subIdx) => {
                        const SubIcon = iconMapping[subLink.icons] || LucideIcons[subLink.icons] || LinkIcon;
                        const isSubActive = location.pathname === subLink.path;

                        return (
                          <li key={subLink.name || subIdx}>
                            <Link
                              to={subLink.path}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-all duration-150
                                ${isSubActive
                                  ? 'text-blue-700 bg-blue-50 font-semibold'
                                  : 'text-neutral-500 hover:text-blue-600 hover:bg-blue-50/30'
                                }
                              `}
                            >
                              <SubIcon className="w-3.5 h-3.5 flex-shrink-0 stroke-[2]" />
                              <span className="truncate flex-1">{subLink.name}</span>
                              {subLink.badge && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
                                  {subLink.badge}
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

            {filteredSidebarLinks.length === 0 && searchQuery && (
              <div className="text-center py-6">
                <Search className="mx-auto text-neutral-300 mb-2 w-5 h-5" />
                <p className="text-xs text-neutral-400">No navigation items match</p>
              </div>
            )}
          </ul>

          {/* Footer Sign Out */}
          <div className="mt-2 pt-2 border-t border-neutral-100">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-neutral-500 transition-all duration-150 hover:bg-red-50 hover:text-red-600 group"
            >
              <div className="w-5 h-5 rounded flex items-center justify-center text-neutral-400 group-hover:text-red-600 transition-colors">
                <LogOut className="w-4 h-4 stroke-[2]" />
              </div>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay Mask */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/10 backdrop-blur-sm md:hidden transition-all duration-300"
        />
      )}
    </>
  );
};

export default Sidebar;