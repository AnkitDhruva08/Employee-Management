import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import * as HiIcons from "react-icons/hi";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import { fetchDashboardLink, fetchDashboard } from "../utils/api";
import { Line, Doughnut } from "react-chartjs-2";
import CompanyLogo from "../components/CompanyLogo";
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
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [quickLinks, setQuickLinks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";
  const baseUrl = "http://localhost:8000";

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

  const getStatusColor = (teamSize) => {
    if (teamSize === 0) return "text-red-500 bg-red-50";
    if (teamSize < 5) return "text-yellow-500 bg-yellow-50";
    return "text-green-500 bg-green-50";
  };

  const getStatusText = (teamSize) => {
    if (teamSize === 0) return "No Employees";
    if (teamSize < 5) return "Small Team";
    return "Active";
  };

  const getColorByIndex = (index, saturation = 70, lightness = 60) => {
    const hue = (index * 137.508) % 360;
    const startColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    const endColor = `hsl(${(hue + 30) % 360}, ${saturation}%, ${
      lightness - 10
    }%)`;
    return `linear-gradient(135deg, ${startColor} 0%, ${endColor} 100%)`;
  };

  const fetchLinks = async ({
    token,
    isSuperUser,
    setQuickLinks,
    setDashboardData,
    setLoading,
    navigate,
  }) => {
    setLoading(true);
    try {
      if (!isSuperUser) {
        const links = await fetchDashboardLink(token);
        setQuickLinks(links.data || links);
      }
      const empDashboard = await fetchDashboard(token);
      setDashboardData(empDashboard);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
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
    const safeSet = (setter) => (data) => {
      if (isMounted) setter(data);
    };
    fetchLinks({
      token,
      isSuperUser,
      setQuickLinks: safeSet(setQuickLinks),
      setDashboardData: safeSet(setDashboardData),
      setLoading: safeSet(setLoading),
      navigate,
    });
    return () => {
      isMounted = false;
    };
  }, [token, isSuperUser, navigate]);

  // Filter and sort companies for superuser
  const filteredAndSortedCompanies =
    isSuperUser && dashboardData?.companies
      ? dashboardData.companies
          .filter(
            (company) =>
              company.company_name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
              company.company_email
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase())
          )
          .sort((a, b) => {
            switch (sortBy) {
              case "name":
                return a.company_name?.localeCompare(b.company_name);
              case "size":
                return b.team_size - a.team_size;
              case "recent":
                return b.id - a.id;
              default:
                return 0;
            }
          })
      : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
        <p className="ml-4 text-xl font-semibold text-gray-700">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <p className="text-red-700 text-lg text-center p-4 rounded-lg bg-white shadow-md">
          {error}
        </p>
      </div>
    );
  }
  // Conditional rendering for incomplete profile message for employees
  if (roleId === 3 && quickLinks) {
    if (!quickLinks.is_complete) {
      return (
        <div className="flex h-screen bg-gray-100">
          <div className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col shadow-lg">
            {dashboardData && (
              <CompanyLogo logoPath={dashboardData.company_logo} />
            )}
            <Sidebar quickLinks={quickLinks} />
          </div>
          <main className="flex-1 flex flex-col overflow-hidden">
            <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
              ✦ {HeaderTitle} ✦
              </span>
            
            </div>
          }
        />
            <div className="p-6 overflow-y-auto flex-1 bg-gradient-to-br from-gray-50 to-indigo-50 flex items-center justify-center">
              <div className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-md mx-auto transform transition-transform duration-300 hover:scale-[1.02]">
                <FaIcons.FaExclamationTriangle className="text-yellow-500 text-6xl mb-6 mx-auto animate-bounce" />
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Profile Incomplete!
                </h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  To access all data for this organization, please{" "}
                  <Link
                    to="/profile-page"
                    className="text-indigo-600 hover:text-indigo-800 font-semibold underline transition-colors duration-200"
                  >
                    update your profile
                  </Link>
                  .
                </p>
                <p className="text-sm text-gray-500">
                  Your profile is essential for a complete experience.
                </p>
              </div>
            </div>
          </main>
        </div>
      );
    } else {
      return (
        <div className="flex h-screen bg-gray-100">
          <div className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col shadow-lg">
            {dashboardData && (
              <CompanyLogo logoPath={dashboardData.company_logo} />
            )}
            <Sidebar quickLinks={quickLinks} />
          </div>
          <main className="flex-1 flex flex-col overflow-hidden">
            <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
              ✦ {HeaderTitle} ✦
              </span>
            
            </div>
          }
        />

            <div className="p-6 overflow-y-auto flex-1 bg-gradient-to-br from-gray-50 to-indigo-50 flex items-center justify-center">
              <div className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-md mx-auto transform transition-transform duration-300 hover:scale-[1.02]">
                <FaIcons.FaCheckCircle className="text-green-500 text-6xl mb-6 mx-auto animate-bounce" />
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Profile Complete!
                </h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  You can now access all your role-based data and features.
                </p>
              </div>
            </div>
          </main>
        </div>
      );
    }
  }

  let statCards = [];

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

      const fullAddress =
        addressParts.length > 0
          ? addressParts.join(", ")
          : "Address not available";

      return {
        id: company.company_id,
        company_id: company.company_id,
        companyName: company.company_name,
        teamSize: company.team_size,
        companyEmail: company.company_email || "Email not available",
        contactNumber: company.contact_number || "Not provided",
        company_size: company.company_size || "Unknown",
        companyLogo: companyLogoUrl,
        address: fullAddress,
        gradient: getColorByIndex(index),
        url: `/company-details/${company.company_id}`,
      };
    });
  } else if ((isCompany || roleId === 1 || roleId === 2) && dashboardData) {
    statCards = [
      {
        id: "total-employees",
        label: "Total Employees",
        value: dashboardData.total_employees ?? 0,
        icon: <FaIcons.FaUsers className="text-white text-3xl" />,
        gradient: getColorByIndex(0),
        url: "/employee-details",
      },
      {
        id: "total-leave",
        label: "Leave Requests",
        value: dashboardData.total_leave_requests ?? 0,
        icon: <FaIcons.FaClipboardList className="text-white text-3xl" />,
        gradient: getColorByIndex(1),
        url: "/leave-table",
      },
      {
        id: "upcoming-events",
        label: "Upcoming Events",
        value: Array.isArray(dashboardData.upcoming_events)
          ? dashboardData.upcoming_events.length
          : 0,
        icon: <FaIcons.FaCalendarAlt className="text-white text-3xl" />,
        gradient: getColorByIndex(2),
        url: "/events",
      },
      {
        id: "total-project",
        label: "Total Projects",
        value: quickLinks.total_projects ?? 0,
        icon: <FaIcons.FaProjectDiagram className="text-white text-3xl" />,
        gradient: getColorByIndex(3),
        url: "/projects",
      },
      {
        id: "total-task",
        label: "Total Tasks",
        value: quickLinks.total_tasks ?? 0,
        icon: <FaIcons.FaTasks className="text-white text-3xl" />,
        gradient: getColorByIndex(4),
        url: "/create-task",
      },
      {
        id: "departments",
        label: "Departments",
        value: Array.isArray(dashboardData.departments)
          ? dashboardData.departments.length
          : dashboardData.departments ?? 0,
        icon: <FaIcons.FaSitemap className="text-white text-3xl" />,
        gradient: getColorByIndex(5),
        url: "/departments",
      },
    ];
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {!isSuperUser && (
        <div className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col shadow-lg">
          {dashboardData && (
            <CompanyLogo logoPath={dashboardData.company_logo} />
          )}
          <Sidebar quickLinks={quickLinks} />
        </div>
      )}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold text-blue-400 ">
              ✦ {HeaderTitle} ✦
              </span>
            
            </div>
          }
        />

        <div className="p-6 overflow-y-auto flex-1 bg-gradient-to-br from-blue-50 to-indigo-100">
          {/* Superuser Dashboard Header */}
          {isSuperUser && (
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    Company Portfolio
                  </h1>
                  <p className="text-gray-600">
                    Manage and monitor all registered companies
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
                    <span className="text-sm text-gray-600 mr-2">Total:</span>
                    <span className="font-semibold text-indigo-600">
                      {dashboardData?.companies?.length || 0} Companies
                    </span>
                  </div>
                </div>
              </div>

              {/* Search and Filter Bar */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <FaIcons.FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search companies by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    >
                      <option value="name">Sort by Name</option>
                      <option value="size">Sort by Team Size</option>
                      <option value="recent">Most Recent</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Company Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {statCards.length > 0 ? (
              statCards.map((card, index) => (
                <div
                  key={card.id}
                  className="group transform transition-all duration-300 hover:scale-[1.02]"
                >
                  {isSuperUser ? (
                    // Superuser Company Card - Enhanced Design
                    <Link to={card.url || "#"} className="block h-full">
                      <div
                        style={{ background: card.gradient }}
                        className="relative rounded-3xl p-6 shadow-2xl text-white h-full flex flex-col justify-between border border-white border-opacity-20 group-hover:shadow-2xl transition-all duration-300 overflow-hidden"
                      >
                        {/* Background Pattern */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white bg-opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white bg-opacity-10 rounded-full translate-y-12 -translate-x-12"></div>

                        {/* Header Section */}
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-grow pr-4">
                              <div className="flex items-center gap-3 mb-3">
                                {card.companyLogo ? (
                                  <img
                                    src={card.companyLogo}
                                    alt={`${card.companyName} Logo`}
                                    className="w-14 h-14 object-contain rounded-xl bg-white p-2 shadow-lg flex-shrink-0"
                                  />
                                ) : (
                                  <div className="w-14 h-14 rounded-xl bg-white bg-opacity-20 flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-lg">
                                    {card.companyName
                                      ? card.companyName.charAt(0).toUpperCase()
                                      : "?"}
                                  </div>
                                )}
                                <div>
                                  <h2 className="text-xl font-bold leading-tight line-clamp-2">
                                    {card.companyName}
                                  </h2>
                                  <span
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-2 ${getStatusColor(
                                      card.teamSize
                                    )}`}
                                  >
                                    {getStatusText(card.teamSize)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <FaIcons.FaExternalLinkAlt className="text-white text-opacity-70 group-hover:text-opacity-100 transition-opacity flex-shrink-0 mt-2" />
                          </div>

                          {/* Stats Section */}
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-white bg-opacity-20 rounded-xl p-3 text-center backdrop-blur-sm">
                              <div className="text-2xl font-bold">
                                {card.teamSize}
                              </div>
                              <div className="text-xs opacity-90">
                                Team Members
                              </div>
                            </div>
                            <div className="bg-white bg-opacity-20 rounded-xl p-3 text-center backdrop-blur-sm">
                              <div className="text-sm font-semibold">
                                {card.company_size}
                              </div>
                              <div className="text-xs opacity-90">
                                Company Size
                              </div>
                            </div>
                          </div>

                          {/* Contact Information */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm">
                              <FaIcons.FaEnvelope className="text-white text-opacity-80 flex-shrink-0" />
                              <span className="truncate">
                                {card.companyEmail}
                              </span>
                            </div>
                            {card.contactNumber &&
                              card.contactNumber !== "Not provided" && (
                                <div className="flex items-center gap-2 text-sm">
                                  <FaIcons.FaPhone className="text-white text-opacity-80 flex-shrink-0" />
                                  <span>{card.contactNumber}</span>
                                </div>
                              )}
                            {card.address &&
                              card.address !== "Address not available" && (
                                <div className="flex items-start gap-2 text-sm">
                                  <FaIcons.FaMapMarkerAlt className="text-white text-opacity-80 flex-shrink-0 mt-0.5" />
                                  <span className="line-clamp-2">
                                    {card.address}
                                  </span>
                                </div>
                              )}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="relative z-10 flex justify-between items-center pt-4 border-t border-white border-opacity-30">
                          <span className="text-sm font-medium">
                            View Details
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
                              ID: {card.company_id}
                            </span>
                            <HiIcons.HiArrowRight className="text-white group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ) : (
                    // Non-superuser cards (keep existing design)
                    <Link
                      to={card.url || "#"}
                      style={{ background: card.gradient }}
                      className="relative rounded-3xl p-6 shadow-xl text-white flex flex-col justify-between transform transition-all duration-300 hover:scale-[1.03] border border-gray-100 group"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-medium">{card.label}</h4>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-4xl font-bold">{card.value}</p>
                        {card.icon}
                      </div>
                    </Link>
                  )}
                </div>
              ))
            ) : isSuperUser ? (
              <div className="col-span-full text-center py-16">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-12 max-w-md mx-auto">
                  <FaIcons.FaBuilding className="text-gray-400 text-6xl mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    No Companies Found
                  </h3>
                  <p className="text-gray-500">
                    {searchTerm
                      ? "No companies match your search criteria."
                      : "There are no companies registered yet."}
                  </p>
                </div>
              </div>
            ) : (
              <p className="col-span-full text-center text-gray-600 text-lg py-10">
                No dashboard data available for your role.
              </p>
            )}
          </div>

          {/* Quick Stats for Superuser */}
          {isSuperUser && dashboardData?.companies && (
            <div className="mt-12 bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Quick Stats
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-xl">
                  <div className="text-2xl font-bold text-blue-600">
                    {dashboardData.companies.length}
                  </div>
                  <div className="text-sm text-gray-600">Total Companies</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-xl">
                  <div className="text-2xl font-bold text-green-600">
                    {
                      dashboardData.companies.filter((c) => c.team_size > 0)
                        .length
                    }
                  </div>
                  <div className="text-sm text-gray-600">Active Companies</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-xl">
                  <div className="text-2xl font-bold text-orange-600">
                    {dashboardData.companies.reduce(
                      (sum, c) => sum + c.team_size,
                      0
                    )}
                  </div>
                  <div className="text-sm text-gray-600">Total Employees</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-xl">
                  <div className="text-2xl font-bold text-purple-600">
                    {
                      dashboardData.companies.filter((c) => !c.company_logo)
                        .length
                    }
                  </div>
                  <div className="text-sm text-gray-600">No Logo</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
