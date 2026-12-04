
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";
import {
  fetchDashboardLink,
  fetchDashboard,
  fecthTasks,
  loadTaskTags,
  fetchEmployees,
} from "@/shared/api";

const monthOptions = [
  { value: "", label: "All Months" },
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const EmployeeTasksToday = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [taskData, setTaskData] = useState<any[]>([]);
  const [taskTags, setTaskTags] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [filterTagId, setFilterTagId] = useState("");
  const [filterEmployeeId, setFilterEmployeeId] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [filterMonth, setFilterMonth] = useState("");

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company");
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const dashboardLinks = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const tags = await loadTaskTags(token);
      const allEmployees = await fetchEmployees(token);
      const tasks = await fecthTasks(
        token,
        filterTagId,
        filterEmployeeId,
        filterStartDate,
        filterEndDate,
        filterMonth
      );
      setQuickLinks(dashboardLinks);
      setDashboardData(dashboard);
      setTaskTags(tags);
      setEmployees(allEmployees);
      setTaskData(tasks);
    } catch (err) {
      console.error("Error:", err);
      localStorage.removeItem("token");
      sessionStorage.clear();
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchData();
  }, [filterTagId, filterEmployeeId, filterStartDate, filterEndDate, filterMonth]);

  const clearFilters = () => {
    setFilterTagId("");
    setFilterEmployeeId("");
    setFilterStartDate("");
    setFilterEndDate("");
    setFilterMonth("");
  };

  // shared input/select class
  const inputClass =
    "form-input";

  const labelClass = "form-label";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={
            <span className="text-2xl font-black text-amber-400 tracking-tight">
              ✦ Employee Task Overview ✦
            </span>
          }
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">

          {/* ── Filters ── */}
          <div className="card p-6 mb-6">
            <h2 className="text-base font-bold text-slate-900 mb-5 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              Filter <span className="text-blue-600">Tasks</span>
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {/* Stage / Tag */}
              <div className="flex flex-col">
                <label className={labelClass}>Stage / Tag</label>
                <select
                  value={filterTagId}
                  onChange={(e) => setFilterTagId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">All Stages / Tags</option>
                  {taskTags.map(({ id, name }: any) => (
                    <option key={id} value={id}>{name}</option>
                  ))}
                </select>
              </div>

              {/* Employee */}
              {(roleId === 1 || roleId === 2 || isCompany) && (
                <div className="flex flex-col">
                  <label className={labelClass}>Employee</label>
                  <select
                    value={filterEmployeeId}
                    onChange={(e) => setFilterEmployeeId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">All Employees</option>
                    {employees.map(({ id, username }: any) => (
                      <option key={id} value={id}>{username}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Start Date */}
              <div className="flex flex-col">
                <label className={labelClass}>Start Date</label>
                <input
                  type="date"
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              {/* End Date */}
              <div className="flex flex-col">
                <label className={labelClass}>End Date</label>
                <input
                  type="date"
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              {/* Month */}
              <div className="flex flex-col">
                <label className={labelClass}>Month</label>
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className={inputClass}
                >
                  {monthOptions.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clear button */}
              <div className="sm:col-span-2 md:col-span-3 lg:col-span-4 xl:col-span-5 flex justify-center mt-2">
                <button
                  onClick={clearFilters}
                  className="btn-secondary px-8"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* ── Tasks Table ── */}
          <div className="card overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                  {["Employee", "Project", "Task", "Project Lead", "Status"].map((col) => (
                    <th key={col} className="py-3 px-6 text-left font-semibold whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {taskData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-400 text-sm">
                      No tasks assigned for selected filters.
                    </td>
                  </tr>
                )}

                {taskData.map((task) => {
                  const tag = taskTags.find((t) => t.id === task.status);
                  const memberNames = task.member_names
                    ? task.member_names.split(",").map((name) => name.trim())
                    : [];

                  return memberNames.map((member, idx) => (
                    <tr
                      key={`${task.id}-member-${idx}`}
                      className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40 transition text-slate-600"
                    >
                      {/* Employee */}
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {member.split(" ").map((word) => word[0]).join("").toUpperCase()}
                          </div>
                          <span className="text-slate-900 font-medium">{member}</span>
                        </div>
                      </td>

                      {/* Project */}
                      <td className="py-3 px-6 text-slate-500">{task.project_name || "-"}</td>

                      {/* Task */}
                      <td className="py-3 px-6 text-slate-900 font-medium">{task.task_name}</td>

                      {/* Project Lead */}
                      <td className="py-3 px-6 text-slate-500">{task.team_lead_name}</td>

                      {/* Status */}
                      <td className="py-3 px-6">
                        {tag ? (
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${tag.color}`}
                          >
                            {tag.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">Unknown</span>
                        )}
                      </td>
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EmployeeTasksToday;
