import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "@/shared/components/feedback/Toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchRoles,
  fetchReportingEmployees,
} from "@/shared/api";
import CompanyLogo from "@/shared/components/brand/CompanyLogo";

import { BACKEND_URL } from "@/config";

const AddEmployee = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    contact_number: "",
    company_email: "",
    personal_email: "",
    date_of_birth: "",
    gender: "",
    job_role: "",
    designation: "",
    date_of_joining: "",
    probation_end: "",
    reporting_to: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, any>>({});
  const [apiError, setApiError] = useState("");
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const headerContent = id ? "Update Employee Records" : "Add New Employee";
  const buttonText = id ? "Update Employee" : "Add Employee";

  const fetchInitialData = async () => {
    try {
      const links = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const userRoles = await fetchRoles(token);
      const employeeList = await fetchReportingEmployees(token);
      setQuickLinks(links.data || links);
      setDashboardData(dashboard);
      setRoles(userRoles);
      setEmployees(employeeList.employees || []);
    } catch (error) {
      console.error("Error fetching initial data:", error);
      setApiError("Failed to load required data.");
    }
  };

  const fetchEmployeeData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      if (!token) throw new Error("No auth token found");
      const response = await fetch(`${BACKEND_URL}/api/employees/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch employee");
      }
      const data = await response.json();
      setFormData({
        first_name: data.first_name || "",
        middle_name: data.middle_name || "",
        last_name: data.last_name || "",
        contact_number: data.contact_number || "",
        company_email: data.company_email || "",
        personal_email: data.personal_email || "",
        date_of_birth: data.date_of_birth || "",
        gender: data.gender || "",
        job_role: data.role_id || "",
        designation: data.designation || "",
        date_of_joining: data.date_of_joining || "",
        probation_end: data.probation_end || "",
        reporting_to: data.reporting_to || "",
      });
    } catch (error) {
      console.error("Error loading employee:", error);
      setApiError(error.message || "Failed to load employee data. Please login again.");
      toast.error("Error", error.message || "Failed to load employee data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    fetchEmployeeData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, contact_number: value }));
    if (formErrors.contact_number) setFormErrors((prev) => ({ ...prev, contact_number: null }));
  };

  const validateForm = () => {
    const errors: Record<string, any> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!formData.first_name?.trim()) errors.first_name = "First Name is required.";
    if (!formData.last_name?.trim()) errors.last_name = "Last Name is required.";
    if (!formData.contact_number?.trim()) errors.contact_number = "Contact Number is required.";
    else if (formData.contact_number.length < 10) errors.contact_number = "Contact Number is too short.";
    if (!formData.company_email?.trim()) errors.company_email = "Company Email is required.";
    else if (!emailRegex.test(formData.company_email)) errors.company_email = "Invalid Company Email format.";
    if (formData.personal_email?.trim() && !emailRegex.test(formData.personal_email))
      errors.personal_email = "Invalid Personal Email format.";

    if (!formData.date_of_birth) {
      errors.date_of_birth = "Date of Birth is required.";
    } else {
      const dob = new Date(formData.date_of_birth);
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() - dob.getDate() < 0)) age--;
      if (age < 18) errors.date_of_birth = "Employee must be at least 18 years old.";
    }

    if (!formData.gender) errors.gender = "Gender is required.";
    if (!formData.job_role) errors.job_role = "Job Role is required.";
    if (!formData.designation?.trim()) errors.designation = "Designation is required.";

    if (!formData.date_of_joining) {
      errors.date_of_joining = "Date of Joining is required.";
    } else {
      const joiningDate = new Date(formData.date_of_joining);
      joiningDate.setHours(0, 0, 0, 0);
      if (joiningDate < today) errors.date_of_joining = "Date of Joining cannot be before today.";
    }

    if (!formData.probation_end) {
      errors.probation_end = "Probation End Date is required.";
    } else {
      const probationDate = new Date(formData.probation_end);
      probationDate.setHours(0, 0, 0, 0);
      if (probationDate < today) errors.probation_end = "Probation End Date cannot be before today.";
      if (formData.date_of_joining) {
        const joiningDate = new Date(formData.date_of_joining);
        joiningDate.setHours(0, 0, 0, 0);
        if (probationDate < joiningDate) errors.probation_end = "Probation End Date must be after Date of Joining.";
      }
    }

    setFormErrors(errors);
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      toast.error("Validation Failed", Object.values(errors)[0]);
      return;
    }
    if (!token) { setApiError("Unauthorized. Please login again."); return; }
    setLoading(true);

    const method = id ? "PUT" : "POST";
    const url = id ? `${BACKEND_URL}/api/employees/${id}/` : `${BACKEND_URL}/api/employees/`;

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(id ? "Updated!" : "Added!", id ? "Employee record updated successfully." : "New employee added successfully.");
        if (!id) {
          setTimeout(() => {
            setFormData({ first_name: "", middle_name: "", last_name: "", contact_number: "", company_email: "", personal_email: "", date_of_birth: "", gender: "", job_role: "", designation: "", date_of_joining: "", probation_end: "", reporting_to: "" });
            setFormErrors({});
          }, 500);
        }
        setTimeout(() => navigate("/employee-details"), 1200);
      } else {
        const errorData = await response.json();
        const apiErrorMsg = errorData?.detail || errorData?.error || "Operation failed.";
        setApiError(apiErrorMsg);
        toast.error("Error", apiErrorMsg);
      }
    } catch (error) {
      setApiError("Server error. There was a problem connecting to the server.");
      toast.error("Error", "Server error. There was a problem connecting to the server.");
    } finally {
      setLoading(false);
    }
  };

  // ── Loading State ──
  if (loading && id && Object.keys(formData).every((key) => !formData[key])) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-1.5 rounded-full border-2 border-cyan-500/10 border-b-cyan-500 animate-spin [animation-direction:reverse]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
          Loading employee data...
        </p>
      </div>
    );
  }

  // ── Reusable field classes ──
  const inputBase = "w-full px-3.5 py-2.5 border bg-slate-50 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none transition-all focus:bg-white focus:ring-4 focus:ring-blue-500/5";
  const inputNormal = `${inputBase} border-slate-200 focus:border-blue-500/50`;
  const inputError = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-500/5`;
  const labelBase = "block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={
            <span className="text-base font-black tracking-tight text-transparent bg-clip-text bg-blue-600">
              ✦ {headerContent}
            </span>
          }
        />

        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white">
          <div className="max-w-5xl mx-auto">

            {/* API Error */}
            {apiError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Personal Information Section */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
                  <div className="w-1 h-5 rounded-full bg-gradient-to-b from-blue-500 to-cyan-500" />
                  <h3 className="text-sm font-black text-slate-800 tracking-tight">Personal Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">

                  {/* First Name */}
                  <div>
                    <label htmlFor="first_name" className={labelBase}>
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" id="first_name" name="first_name"
                      value={formData.first_name} onChange={handleChange}
                      className={formErrors.first_name ? inputError : inputNormal}
                      placeholder="e.g. John" autoComplete="given-name"
                    />
                    {formErrors.first_name && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.first_name}</p>}
                  </div>

                  {/* Middle Name */}
                  <div>
                    <label htmlFor="middle_name" className={labelBase}>Middle Name</label>
                    <input
                      type="text" id="middle_name" name="middle_name"
                      value={formData.middle_name} onChange={handleChange}
                      className={inputNormal} placeholder="e.g. David"
                      autoComplete="additional-name"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label htmlFor="last_name" className={labelBase}>
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" id="last_name" name="last_name"
                      value={formData.last_name} onChange={handleChange}
                      className={formErrors.last_name ? inputError : inputNormal}
                      placeholder="e.g. Doe" autoComplete="family-name"
                    />
                    {formErrors.last_name && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.last_name}</p>}
                  </div>

                  {/* Contact Number */}
                  <div>
                    <label htmlFor="contact_number" className={labelBase}>
                      Contact Number <span className="text-red-500">*</span>
                    </label>
                    <PhoneInput
                      country={"in"}
                      value={formData.contact_number}
                      onChange={handlePhoneChange}
                      inputProps={{
                        id: "contact_number",
                        name: "contact_number",
                        className: `w-full pl-14 pr-4 py-2.5 text-xs rounded-xl transition-all outline-none bg-slate-50 text-slate-800 placeholder-slate-400 ${
                          formErrors.contact_number
                            ? "border border-red-300 focus:ring-2 focus:ring-red-500/10"
                            : "border border-slate-200 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 focus:bg-white"
                        }`,
                        placeholder: "e.g. +91 9876543210",
                      }}
                      containerStyle={{ width: "100%", border: "none" }}
                      buttonStyle={{
                        borderRadius: "0.75rem 0 0 0.75rem",
                        backgroundColor: "#f8fafc",
                        borderRight: formErrors.contact_number ? "1px solid #fca5a5" : "1px solid #e2e8f0",
                        border: formErrors.contact_number ? "1px solid #fca5a5" : "1px solid #e2e8f0",
                      }}
                      dropdownStyle={{ borderRadius: "0.75rem" }}
                    />
                    {formErrors.contact_number && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.contact_number}</p>}
                  </div>

                  {/* Company Email */}
                  <div>
                    <label htmlFor="company_email" className={labelBase}>
                      Company Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email" id="company_email" name="company_email"
                      value={formData.company_email} onChange={handleChange}
                      className={formErrors.company_email ? inputError : inputNormal}
                      placeholder="e.g. john@company.com"
                    />
                    {formErrors.company_email && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.company_email}</p>}
                  </div>

                  {/* Personal Email */}
                  <div>
                    <label htmlFor="personal_email" className={labelBase}>Personal Email</label>
                    <input
                      type="email" id="personal_email" name="personal_email"
                      value={formData.personal_email} onChange={handleChange}
                      className={formErrors.personal_email ? inputError : inputNormal}
                      placeholder="e.g. john@gmail.com"
                    />
                    {formErrors.personal_email && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.personal_email}</p>}
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label htmlFor="date_of_birth" className={labelBase}>
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date" id="date_of_birth" name="date_of_birth"
                      value={formData.date_of_birth} onChange={handleChange}
                      className={formErrors.date_of_birth ? inputError : inputNormal}
                    />
                    {formErrors.date_of_birth && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.date_of_birth}</p>}
                  </div>

                  {/* Gender */}
                  <div>
                    <label htmlFor="gender" className={labelBase}>
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="gender" name="gender"
                      value={formData.gender} onChange={handleChange}
                      className={formErrors.gender ? inputError : inputNormal}
                    >
                      <option value="">-- Select Gender --</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {formErrors.gender && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.gender}</p>}
                  </div>

                </div>
              </div>

              {/* Employment Information Section */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
                  <div className="w-1 h-5 rounded-full bg-gradient-to-b from-cyan-500 to-blue-500" />
                  <h3 className="text-sm font-black text-slate-800 tracking-tight">Employment Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">

                  {/* Job Role */}
                  <div>
                    <label htmlFor="job_role" className={labelBase}>
                      Job Role <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="job_role" name="job_role"
                      value={formData.job_role} onChange={handleChange}
                      className={formErrors.job_role ? inputError : inputNormal}
                    >
                      <option value="">-- Select Job Role --</option>
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>{role.role_name}</option>
                      ))}
                    </select>
                    {formErrors.job_role && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.job_role}</p>}
                  </div>

                  {/* Designation */}
                  <div>
                    <label htmlFor="designation" className={labelBase}>
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" id="designation" name="designation"
                      value={formData.designation} onChange={handleChange}
                      className={formErrors.designation ? inputError : inputNormal}
                      placeholder="e.g. Frontend Developer"
                    />
                    {formErrors.designation && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.designation}</p>}
                  </div>

                  {/* Reporting To */}
                  <div>
                    <label htmlFor="reporting_to" className={labelBase}>Reporting Manager</label>
                    <select
                      id="reporting_to" name="reporting_to"
                      value={formData.reporting_to} onChange={handleChange}
                      className={formErrors.reporting_to ? inputError : inputNormal}
                    >
                      <option value="">-- Select Reporting Manager --</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.name}>{emp.name}</option>
                      ))}
                    </select>
                    {formErrors.reporting_to && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.reporting_to}</p>}
                  </div>

                  {/* Date of Joining */}
                  <div>
                    <label htmlFor="date_of_joining" className={labelBase}>
                      Date of Joining <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date" id="date_of_joining" name="date_of_joining"
                      value={formData.date_of_joining} onChange={handleChange}
                      className={formErrors.date_of_joining ? inputError : inputNormal}
                    />
                    {formErrors.date_of_joining && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.date_of_joining}</p>}
                  </div>

                  {/* Probation End */}
                  <div>
                    <label htmlFor="probation_end" className={labelBase}>
                      Probation End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date" id="probation_end" name="probation_end"
                      value={formData.probation_end} onChange={handleChange}
                      className={formErrors.probation_end ? inputError : inputNormal}
                    />
                    {formErrors.probation_end && <p className="text-red-500 text-[10px] mt-1 font-medium">{formErrors.probation_end}</p>}
                  </div>

                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pb-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-8 py-3 rounded-xl text-sm transition shadow-sm shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      {id ? "Updating..." : "Adding..."}
                    </>
                  ) : (
                    buttonText
                  )}
                </button>
              </div>

            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AddEmployee;