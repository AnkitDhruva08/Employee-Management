// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import FileUpload from "@/shared/components/files/FileUpload";
import Sidebar from "@/shared/layouts/Sidebar";
import { Eye, Pencil, Trash2, X, Search, FolderOpen, Zap, CheckCircle, AlertCircle, MapPin, PauseCircle } from "lucide-react";
import Select from "react-select";
import ProjectCreationModal from "@/features/projects/components/ProjectCreationModal";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import { toast } from "@/shared/components/feedback/Toast";
import {
  fetchDashboard,
  fetchProjects,
  fetchProjectSidebar,
  fetchEmployees,
  fetchProjectById,
  fetchProjectDropdown,
  fetchDashboardLink,
} from "@/shared/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

import { BACKEND_URL } from "@/config";

// ── react-select light theme styles ──
const lightSelectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "#f9fafb",
    borderColor: state.isFocused ? "#3b82f6" : "#e5e7eb",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(59, 130, 246, 0.1)" : "none",
    color: "#1f2937",
    borderRadius: "0.75rem",
    minHeight: "38px",
    "&:hover": { borderColor: "#3b82f6" },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "0.75rem",
    overflow: "hidden",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#3b82f6"
      : state.isFocused
      ? "#f3f4f6"
      : "transparent",
    color: state.isSelected ? "#ffffff" : "#1f2937",
    fontSize: "0.875rem",
  }),
  singleValue: (base) => ({ ...base, color: "#1f2937", fontSize: "0.875rem" }),
  placeholder: (base) => ({ ...base, color: "#9ca3af", fontSize: "0.875rem" }),
  input: (base) => ({ ...base, color: "#1f2937" }),
  clearIndicator: (base) => ({ ...base, color: "#9ca3af", "&:hover": { color: "#1f2937" } }),
  dropdownIndicator: (base) => ({ ...base, color: "#9ca3af", "&:hover": { color: "#3b82f6" } }),
  indicatorSeparator: (base) => ({ ...base, backgroundColor: "#e5e7eb" }),
};

const Projects = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentProjectData, setCurrentProjectData] = useState<any>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewProject, setViewProject] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [projectDropdownOptions, setProjectDropdownOptions] = useState<any[]>([]);

  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [projectStatusCounts, setProjectStatusCounts] = useState({
    "In Progress": 0,
    Done: 0,
    Blocked: 0,
    Planned: 0,
    "On Hold": 0,
    Total: 0,
  });

  const pageSize = 5;

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";

  const [selectedProjectId, setSelectedProjectId] = useState<any>(null);

  const statusColors = {
    "In Progress": "#F97316",
    Done:          "#22C55E",
    Blocked:       "#EF4444",
    Planned:       "#3B82F6",
    "On Hold":     "#F59E0B",
  };

  const HeaderTitle = isSuperUser
    ? "Superuser Project Hub"
    : isCompany
    ? "Company Projects Overview"
    : roleId === 3
    ? "My Projects & Tasks"
    : roleId === 2
    ? "HR Project Tracker"
    : roleId === 1
    ? "Admin Project Control"
    : "Projects Workspace";

  const fetchData = useCallback(async () => {
    try {
      const empDashboard = await fetchDashboard(token);
      const employeesData = await fetchEmployees(token);
      const projectDropdownResponse = await fetchProjectDropdown(token);
      const links = await fetchDashboardLink(token);
      setQuickLinks(links.data || links);
      setDashboardData(empDashboard);
      setEmployees(Array.isArray(employeesData) ? employeesData : [employeesData]);
      setProjectDropdownOptions(
        projectDropdownResponse.projects.map((p) => ({
          value: p.id,
          label: p.project_name,
        }))
      );

      if (id) {
        const projectData = await fetchProjectById(token, id);
        setProjects([projectData]);
        setTotalCount(1);
        setSelectedProjectId(projectData.id);
        setCurrentProjectData(projectData);
        setProjectStatusCounts((prev) => ({
          ...prev,
          "In Progress": projectData.status === "In Progress" ? 1 : 0,
          Done:          projectData.status === "Done"          ? 1 : 0,
          Blocked:       projectData.status === "Blocked"       ? 1 : 0,
          Planned:       projectData.status === "Planned"       ? 1 : 0,
          "On Hold":     projectData.status === "On Hold"       ? 1 : 0,
          Total: 1,
        }));
      } else {
        const projectsData = await fetchProjects(
          token, currentPage, pageSize, statusFilter?.value || "", selectedProjectId
        );
        setProjects(projectsData.results);
        setTotalCount(projectsData.count);
        setProjectStatusCounts({
          "In Progress": projectsData["In Progress"] || 0,
          Done:          projectsData.Done            || 0,
          Blocked:       projectsData.Blocked         || 0,
          Planned:       projectsData.Planned         || 0,
          "On Hold":     projectsData["On Hold"]      || 0,
          Total:         projectsData.count           || 0,
        });
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("Failed to load projects. Please log in again.");
      localStorage.removeItem("token");
      sessionStorage.clear();
    }
  }, [token, navigate, currentPage, pageSize, statusFilter, selectedProjectId, id]);

  useEffect(() => {
    if (!token) return;
    fetchData();
  }, [fetchData, token]);

  const handleAddOrUpdateProject = async (formData) => {
    const data = new FormData();
    for (const key in formData) {
      if (formData[key] instanceof File) {
        data.append(key, formData[key]);
      } else if (Array.isArray(formData[key])) {
        formData[key].forEach((item) => data.append(`${key}`, item));
      } else {
        data.append(key, formData[key]);
      }
    }

    const url = isEditMode
      ? `${BACKEND_URL}/api/project-management/${currentProjectData.id}/`
      : `${BACKEND_URL}/api/project-management/`;

    try {
      const response = await fetch(url, {
        method: isEditMode ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.message || JSON.stringify(errorData));
      }
      toast.success(`Project ${isEditMode ? "updated" : "created"} successfully.`);
      setModalOpen(false);
      setIsEditMode(false);
      setCurrentProjectData(null);
      fetchData();
    } catch (err) {
      toast.error(err.message || "Failed to save project.");
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentProjectData(null);
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setIsEditMode(true);
    setCurrentProjectData(project);
    setModalOpen(true);
  };

  const normalizedProjects = Array.isArray(projects)
    ? projects
    : projects && typeof projects === "object"
    ? [projects]
    : [];

  const statusDistribution = Object.keys(statusColors).map((status) => ({
    name:  status,
    value: normalizedProjects.filter((p) => p.status === status).length,
  }));

  const timelineData = normalizedProjects
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
    .map((proj, index) => ({ date: proj.start_date, total: index + 1 }));

  const handleDelete = async (projectId) => {
    const confirmed = window.confirm("Are you sure you want to delete this project?");
    if (confirmed) {
      try {
        const response = await fetch(
          `${BACKEND_URL}/api/project-management/${projectId}/`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "Failed to delete project");
        }
        toast.success("Project deleted successfully.");
        if (id) navigate("/projects");
        else fetchData();
      } catch (err) {
        toast.error(err.message || "Failed to delete project.");
      }
    }
  };

  const filteredProjects = id
    ? normalizedProjects
    : normalizedProjects.filter((project) => {
        const matchesProject = !selectedProjectId || project.id === selectedProjectId;
        const matchesStatus  = !statusFilter       || project.status === statusFilter.value;
        return matchesProject && matchesStatus;
      });

  // ── stat cards config ──
  const statCards = [
    { label: "Total Projects", value: projectStatusCounts["Total"],       color: "from-[#f43f5e] to-[#f97316]", icon: FolderOpen },
    { label: "In Progress",    value: projectStatusCounts["In Progress"], color: "from-[#10b981] to-[#06b6d4]", icon: Zap },
    { label: "Done",           value: projectStatusCounts["Done"],        color: "from-[#6366f1] to-[#3b82f6]", icon: CheckCircle },
    { label: "Blocked",        value: projectStatusCounts["Blocked"],     color: "from-[#ec4899] to-[#8b5cf6]", icon: AlertCircle },
    { label: "Planned",        value: projectStatusCounts["Planned"],     color: "from-[#22c55e] to-[#84cc16]", icon: MapPin },
    { label: "On Hold",        value: projectStatusCounts["On Hold"],     color: "from-[#f43f5e] to-[#ef4444]", icon: PauseCircle },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar quickLinks={quickLinks} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ {HeaderTitle}
            </span>
          }
        />

        <div className="flex-1 overflow-y-auto p-6">

          {/* Stat Cards */}
          {!id && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 mb-6">
  {statCards.map((card, idx) => {
    const Icon = card.icon;
    return (
      <div
        key={idx}
        className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg bg-gradient-to-br ${card.color} 
          transition-all duration-300 ease-out
          hover:scale-[1.05] hover:shadow-2xl hover:shadow-black/20
          border border-white/15 flex flex-col justify-between min-h-[150px]
          group cursor-pointer`}
      >
        {/* Decorative animated glow background */}
        <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-white/15" />
        <div className="absolute -left-4 -bottom-4 w-20 h-20 bg-black/10 rounded-full blur-xl" />

        {/* Top Section: Label & Icon */}
        <div className="flex items-start justify-between z-10 mb-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-white/80 uppercase">
              {card.label}
            </p>
            <div className="h-1 w-8 bg-white/40 rounded-full mt-2 transition-all duration-300 group-hover:w-12 group-hover:bg-white/60" />
          </div>
          
          {/* Icon Container */}
          <div className="p-2.5 rounded-lg bg-white/15 backdrop-blur-sm border border-white/20 group-hover:bg-white/25 group-hover:border-white/40 transition-all duration-300 shadow-lg">
            <Icon className="w-6 h-6 text-white opacity-90" strokeWidth={1.5} />
          </div>
        </div>

        {/* Main Value Section */}
        <div className="mt-auto z-10">
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl md:text-5xl font-black tracking-tight drop-shadow-sm">
              {card.value ?? 0}
            </h3>
          </div>
          
          {/* Subtle hover indicator */}
          <div className="flex items-center gap-1 text-xs font-semibold text-white/60 mt-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1">
            <span>View More</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    );
  })}
</div>
          )}

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-5 mb-6">
            {/* Pie Chart */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Project Status</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" nameKey="name" outerRadius={80} label>
                    {statusDistribution.map((entry, index) => (
                      <Cell key={index} fill={statusColors[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", color: "#1f2937" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Line Chart */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Timeline</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", color: "#1f2937" }}
                  />
                  <Legend wrapperStyle={{ color: "#6b7280", fontSize: 12 }} />
                  <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Projects Header Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 mb-5 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Title */}
              <div className="flex items-center gap-2">
                <span className="text-blue-500 font-bold">✦</span>
                <h2 className="text-sm font-bold text-slate-800 tracking-tight">Projects</h2>
              </div>

              {/* Controls */}
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                {(roleId === 1 || isCompany) && (
                  <button
                    onClick={openAddModal}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold text-xs hover:bg-blue-700 transition-all duration-200 shadow-sm whitespace-nowrap"
                  >
                    + Add Project
                  </button>
                )}

                {!id && (
                  <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto">
                    <Select
                      styles={lightSelectStyles}
                      className="w-full lg:w-48"
                      options={projectDropdownOptions}
                      onChange={(opt) => setSelectedProjectId(opt?.value || null)}
                      isClearable
                      placeholder="Filter by Project"
                      value={
                        selectedProjectId
                          ? projectDropdownOptions.find((p) => p.value === selectedProjectId)
                          : null
                      }
                    />
                    <Select
                      styles={lightSelectStyles}
                      className="w-full lg:w-48"
                      options={[
                        { value: "In Progress", label: "In Progress" },
                        { value: "Done",        label: "Done"        },
                        { value: "Blocked",     label: "Blocked"     },
                        { value: "Planned",     label: "Planned"     },
                        { value: "On Hold",     label: "On Hold"     },
                      ]}
                      onChange={setStatusFilter}
                      isClearable
                      placeholder="Filter by Status"
                      value={statusFilter}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Projects Table */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/50">
                    {["Project Name", "Started Date", "Project Phase", "Status",
                      ...(roleId === 3 ? ["Progress", "Team Leader"] : []),
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {filteredProjects.length > 0 ? (
                    filteredProjects.map((project) => (
                      <tr
                        key={project.id}
                        className="hover:bg-slate-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900">{project.project_name}</td>
                        <td className="px-6 py-4 text-slate-600">{project.start_date}</td>
                        <td className="px-6 py-4 text-slate-600">{project.phase}</td>
                        <td className="px-6 py-4">
                          <span
                            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap"
                            style={{ backgroundColor: statusColors[project.status] || "#9CA3AF" }}
                          >
                            {project.status}
                          </span>
                        </td>

                        {roleId === 3 && (
                          <td className="px-6 py-4">
                            {project.progress ? (
                              <div className="w-full bg-slate-200 rounded-full h-4">
                                <div
                                  className="h-4 rounded-full text-[10px] font-semibold text-white text-center leading-4"
                                  style={{
                                    width: `${project.progress}%`,
                                    backgroundColor:
                                      project.progress >= 80 ? "#22C55E"
                                      : project.progress >= 50 ? "#F97316"
                                      : "#EF4444",
                                  }}
                                >
                                  {project.progress}%
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">N/A</span>
                            )}
                          </td>
                        )}

                        {roleId === 3 && (
                          <td className="px-6 py-4 text-slate-700">
                            {project.team_leader || <span className="text-slate-400">N/A</span>}
                          </td>
                        )}

                        <td className="px-6 py-4 space-x-3 whitespace-nowrap">
                          <button
                            className="text-slate-400 hover:text-blue-600 transition-colors"
                            onClick={() => { setViewProject(project); setViewModalOpen(true); }}
                            title="View"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            className="text-slate-400 hover:text-emerald-600 transition-colors"
                            onClick={() => openEditModal(project)}
                            title="Edit"
                          >
                            <Pencil size={17} />
                          </button>
                          {(roleId === 1 || isCompany) && (
                            <button
                              className="text-slate-400 hover:text-red-600 transition-colors"
                              onClick={() => handleDelete(project.id)}
                              title="Delete"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={roleId === 3 ? 7 : 5}
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        No projects found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {!id && (
            <div className="flex justify-between items-center mt-5 px-5 py-3 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
              <p className="text-xs text-slate-600 font-medium">
                Page {currentPage} of {Math.ceil(totalCount / pageSize) || 1}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { if (currentPage > 1) setCurrentPage(currentPage - 1); }}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium"
                >
                  ← Prev
                </button>

                {Array.from({ length: Math.ceil(totalCount / pageSize) }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  onClick={() => { if (currentPage < Math.ceil(totalCount / pageSize)) setCurrentPage(currentPage + 1); }}
                  disabled={currentPage === Math.ceil(totalCount / pageSize)}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Project Creation/Edit Modal */}
          <ProjectCreationModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSubmit={handleAddOrUpdateProject}
            initialData={currentProjectData}
            employees={employees}
            isEditMode={isEditMode}
          />

          {/* View Project Details Modal */}
          {viewModalOpen && viewProject && (
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white border border-slate-200/80 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl p-6">

                {/* Modal Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-500 font-bold">✦</span>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Project Details</h2>
                  </div>
                  <button
                    onClick={() => setViewModalOpen(false)}
                    className="text-slate-400 hover:text-slate-900 transition-colors text-2xl leading-none"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-5 text-slate-700">
                  {/* Grid details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: "Project Name", value: viewProject.project_name },
                      { label: "Start Date",   value: viewProject.start_date   },
                      { label: "End Date",     value: viewProject.end_date     },
                      { label: "Phase",        value: viewProject.phase        },
                      { label: "Company",      value: viewProject.company      },
                      { label: "Client Name",  value: viewProject.client_name  },
                      { label: "Design Available", value: viewProject.design_available ? "Yes" : "No" },
                    ].filter((f) => f.value).map(({ label, value }: any) => (
                      <div key={label} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                        <p className="text-sm text-slate-900 font-semibold">{value}</p>
                      </div>
                    ))}

                    {/* Status badge */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Status</p>
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: statusColors[viewProject.status] || "#9CA3AF" }}
                      >
                        {viewProject.status}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</p>
                    <div
                      className="prose prose-sm max-w-none overflow-auto max-h-40 text-slate-700"
                      dangerouslySetInnerHTML={{ __html: viewProject.description }}
                    />
                  </div>

                  {/* Assigned Employees */}
                  {viewProject.assigned_to && viewProject.assigned_to.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                        Assigned Employees
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {viewProject.assigned_to.map((employee, index) => (
                          <div
                            key={employee.id || index}
                            className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 hover:border-blue-200 hover:bg-blue-50/30 transition-all"
                          >
                            <p className="font-semibold text-slate-900 text-sm">
                              {employee.first_name} {employee.middle_name} {employee.last_name}
                            </p>
                            {employee.role_name      && <p className="text-xs text-slate-600 mt-1">Role: {employee.role_name}</p>}
                            {employee.company_email  && <p className="text-xs text-slate-600">Email: {employee.company_email}</p>}
                            {employee.contact_number && <p className="text-xs text-slate-600">Contact: {employee.contact_number}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* File Uploads */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80">
                    {viewProject.srs_file && (
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">SRS Document</p>
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                          <FileUpload isView={true} initialFiles={[viewProject.srs_file]} onFilesSelected={() => {}} />
                        </div>
                      </div>
                    )}
                    {viewProject.wireframe_file && viewProject.design_available && (
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Wireframe Document</p>
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                          <FileUpload isView={true} initialFiles={[viewProject.wireframe_file]} onFilesSelected={() => {}} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end mt-6 pt-4 border-t border-slate-200/80">
                  <button
                    onClick={() => setViewModalOpen(false)}
                    className="px-6 py-2.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-semibold text-sm hover:bg-slate-200 hover:text-slate-900 transition-all duration-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default Projects;