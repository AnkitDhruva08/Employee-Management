
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import CompanyLogo from "../components/CompanyLogo";
import {
  fetchDashboardLink,
  fetchDashboard,
  fecthTasks,
  loadTaskTags,
  fetchEmployees,
} from "../utils/api";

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
  const [dashboardData, setDashboardData] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
  const [taskData, setTaskData] = useState([]);
  const [taskTags, setTaskTags] = useState([]);
  const [employees, setEmployees] = useState([]);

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
    "w-full p-2.5 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-sm placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition";

  const labelClass = "text-xs font-semibold text-neutral-400 mb-1.5 block uppercase tracking-wider";

  return (
    <div className="flex h-screen bg-neutral-950 overflow-hidden">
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

        <main className="flex-1 overflow-y-auto p-6 bg-neutral-950">

          {/* ── Filters ── */}
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl mb-6">
            <h2 className="text-base font-black text-white mb-5 flex items-center gap-2">
              <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              Filter <span className="text-amber-400">Tasks</span>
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
                  <option value="" className="bg-neutral-800">All Stages / Tags</option>
                  {taskTags.map(({ id, name }) => (
                    <option key={id} value={id} className="bg-neutral-800">{name}</option>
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
                    <option value="" className="bg-neutral-800">All Employees</option>
                    {employees.map(({ id, username }) => (
                      <option key={id} value={id} className="bg-neutral-800">{username}</option>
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
                    <option key={month.value} value={month.value} className="bg-neutral-800">
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clear button */}
              <div className="sm:col-span-2 md:col-span-3 lg:col-span-4 xl:col-span-5 flex justify-center mt-2">
                <button
                  onClick={clearFilters}
                  className="px-8 py-2.5 bg-neutral-800 border border-neutral-700 hover:border-red-400 text-neutral-400 hover:text-red-400 font-semibold rounded-xl text-sm transition"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* ── Tasks Table ── */}
          <div className="overflow-x-auto rounded-2xl border border-neutral-800">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-neutral-900 border-b border-neutral-800 text-neutral-400 text-xs uppercase tracking-wider">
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
                    <td colSpan="5" className="text-center py-10 text-neutral-600 text-sm">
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
                      className="border-b border-neutral-800 hover:bg-neutral-900 transition text-neutral-300 even:bg-neutral-950"
                    >
                      {/* Employee */}
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-amber-400 text-neutral-900 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0">
                            {member.split(" ").map((word) => word[0]).join("").toUpperCase()}
                          </div>
                          <span className="text-white font-medium">{member}</span>
                        </div>
                      </td>

                      {/* Project */}
                      <td className="py-3 px-6 text-neutral-400">{task.project_name || "-"}</td>

                      {/* Task */}
                      <td className="py-3 px-6 text-white font-medium">{task.task_name}</td>

                      {/* Project Lead */}
                      <td className="py-3 px-6 text-neutral-400">{task.team_lead_name}</td>

                      {/* Status */}
                      <td className="py-3 px-6">
                        {tag ? (
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${tag.color}`}
                          >
                            {tag.name}
                          </span>
                        ) : (
                          <span className="text-neutral-600 text-xs">Unknown</span>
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
