import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchRoles,
  fetchReportingEmployees,
} from "../utils/api";
import CompanyLogo from "../components/CompanyLogo";

const AddEmployee = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [dashboardData, setDashboardData] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
  const [employees, setEmployees] = useState([]);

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

  const [formErrors, setFormErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const headerContent = id ? "UPDATE EMPLOYEE RECORDS" : "ADD NEW EMPLOYEE";
  const buttonText = id ? "UPDATE EMPLOYEE" : "ADD EMPLOYEE";

  // Fetch initial data
  const fetchInitialData = async () => {
    try {
      const links = await fetchDashboardLink(token);
      const dashboard = await fetchDashboard(token);
      const userRoles = await fetchRoles(token);
      const employeeList = await fetchReportingEmployees(token);
      setQuickLinks(links.data || links);
      setDashboardData(dashboard);
      setRoles(userRoles);
      console.log("employeeList", employeeList);
      setEmployees(employeeList.employees || []);
    } catch (error) {
      console.error("Error fetching initial data:", error);
      setApiError("Failed to load required data.");
    }
  };

  // Fetch employee data for editing
  const fetchEmployeeData = async () => {
    if (!id) return;

    setLoading(true);
    try {
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(
        `http://localhost:8000/api/employees/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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
      setApiError(
        error.message || "Failed to load employee data. Please login again."
      );

      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to load employee data.",
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    fetchEmployeeData();
  }, [id]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));

    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors((prevErrors) => ({ ...prevErrors, [name]: null }));
    }
  };

  // Handle phone number change
  const handlePhoneChange = (value) => {
    setFormData((prevState) => ({ ...prevState, contact_number: value }));

    if (formErrors.contact_number) {
      setFormErrors((prevErrors) => ({ ...prevErrors, contact_number: null }));
    }
  };

  // Validate form data
  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize time for comparison

    // Required fields validation
    if (!formData.first_name?.trim()) {
      errors.first_name = "First Name is required.";
    }

    if (!formData.last_name?.trim()) {
      errors.last_name = "Last Name is required.";
    }

    if (!formData.contact_number?.trim()) {
      errors.contact_number = "Contact Number is required.";
    } else if (formData.contact_number.length < 10) {
      errors.contact_number = "Contact Number is too short.";
    }

    if (!formData.company_email?.trim()) {
      errors.company_email = "Company Email is required.";
    } else if (!emailRegex.test(formData.company_email)) {
      errors.company_email = "Invalid Company Email format.";
    }

    // Personal email validation (optional but must be valid if provided)
    if (
      formData.personal_email?.trim() &&
      !emailRegex.test(formData.personal_email)
    ) {
      errors.personal_email = "Invalid Personal Email format.";
    }

    // Date of Birth validation
    if (!formData.date_of_birth) {
      errors.date_of_birth = "Date of Birth is required.";
    } else {
      const dob = new Date(formData.date_of_birth);
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      const dayDiff = today.getDate() - dob.getDate();

      if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
        age--;
      }

      if (age < 18) {
        errors.date_of_birth = "Employee must be at least 18 years old.";
      }
    }

    if (!formData.gender) {
      errors.gender = "Gender is required.";
    }

    if (!formData.job_role) {
      errors.job_role = "Job Role is required.";
    }

    if (!formData.designation?.trim()) {
      errors.designation = "Designation is required.";
    }

    // ✅ Date of Joining validation
    if (!formData.date_of_joining) {
      errors.date_of_joining = "Date of Joining is required.";
    } else {
      const joiningDate = new Date(formData.date_of_joining);
      joiningDate.setHours(0, 0, 0, 0);

      if (joiningDate < today) {
        errors.date_of_joining = "Date of Joining cannot be before today.";
      }
    }

    // ✅ Probation End validation
    if (!formData.probation_end) {
      errors.probation_end = "Probation End Date is required.";
    } else {
      const probationDate = new Date(formData.probation_end);
      probationDate.setHours(0, 0, 0, 0);

      if (probationDate < today) {
        errors.probation_end = "Probation End Date cannot be before today.";
      }

      // Optional: Ensure probation_end is after joining date
      if (formData.date_of_joining) {
        const joiningDate = new Date(formData.date_of_joining);
        joiningDate.setHours(0, 0, 0, 0);

        if (probationDate < joiningDate) {
          errors.probation_end =
            "Probation End Date must be after Date of Joining.";
        }
      }
    }

    setFormErrors(errors);
    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    // 1️⃣ Validate form
    const errors = validateForm();
    setFormErrors(errors);

    // If validation fails, stop the API call
    if (Object.keys(errors).length > 0) {
      return; // exit early
    }

    if (!token) {
      setApiError("Unauthorized. Please login again.");
      return;
    }

    setLoading(true);

    const method = id ? "PUT" : "POST";
    const url = id
      ? `http://localhost:8000/api/employees/${id}/`
      : "http://localhost:8000/api/employees/";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const successTitle = id ? "Updated!" : "Added!";
        const successText = id
          ? "Employee record has been updated successfully."
          : "New employee has been added successfully.";

        Swal.fire({
          title: successTitle,
          text: successText,
          icon: "success",
          showCancelButton: true,
          confirmButtonText: id ? "Update Another" : "Add Another",
          cancelButtonText: "Go to Employee List",
          reverseButtons: true,
        }).then((result) => {
          if (result.isConfirmed && !id) {
            // Reset form for adding another employee
            setFormData({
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
            setFormErrors({});
          } else {
            navigate("/employee-details");
          }
        });
      } else {
        const errorData = await response.json();
        const apiErrorMsg =
          errorData?.detail || errorData?.error || "Operation failed.";
        setApiError(apiErrorMsg);
      }
    } catch (error) {
      setApiError(
        "Server error. There was a problem connecting to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading state for editing mode
  if (loading && id && Object.keys(formData).every((key) => !formData[key])) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-blue-600 text-xl font-medium animate-pulse">
          Loading employee data...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto flex flex-col">
        {dashboardData && <CompanyLogo logoPath={dashboardData.company_logo} />}
        <Sidebar quickLinks={quickLinks} />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header title={`✨ ${headerContent} ✨`} />

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div className="max-w-6xl w-full mx-auto my-8 p-10 bg-white rounded-3xl shadow-2xl border border-gray-200 transform transition-transform duration-300 ease-in-out hover:scale-[1.005]">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Section Title */}
              <h3 className="text-2xl md:text-3xl font-bold text-gray-800 border-b-2 border-blue-200 pb-3 mb-6 relative group">
                Personal Information
                <span className="absolute left-0 bottom-0 w-16 h-1 bg-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                {/* First Name */}
                <div className="relative group">
                  <label
                    htmlFor="first_name"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    First Name <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.first_name
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400`}
                    placeholder="e.g. John"
                    autoComplete="given-name"
                  />
                  {formErrors.first_name && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.first_name}
                    </p>
                  )}
                </div>

                {/* Middle Name */}
                <div className="relative group">
                  <label
                    htmlFor="middle_name"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    Middle Name
                  </label>
                  <input
                    type="text"
                    id="middle_name"
                    name="middle_name"
                    value={formData.middle_name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400"
                    placeholder="e.g. David"
                    autoComplete="additional-name"
                  />
                </div>

                {/* Last Name */}
                <div className="relative group">
                  <label
                    htmlFor="last_name"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    Last Name <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.last_name
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400`}
                    placeholder="e.g. Doe"
                    autoComplete="family-name"
                  />
                  {formErrors.last_name && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.last_name}
                    </p>
                  )}
                </div>

                {/* Contact Number */}
                <div className="relative group">
                  <label
                    htmlFor="contact_number"
                    className="block text-gray-800 font-semibold mb-2 text-sm"
                  >
                    📞 Contact Number{" "}
                    <span className="text-red-700 ml-1">*</span>
                  </label>
                  <PhoneInput
                    country={"in"}
                    value={formData.contact_number}
                    onChange={handlePhoneChange}
                    inputProps={{
                      id: "contact_number",
                      name: "contact_number",
                      className: `w-full pl-14 pr-4 py-3 text-sm rounded-xl transition-all duration-200 outline-none ${
                        formErrors.contact_number
                          ? "border border-red-500 focus:ring-2 focus:ring-red-300"
                          : "border border-gray-300 focus:ring-2 focus:ring-blue-400"
                      } bg-white text-gray-800 placeholder-gray-400 shadow-sm`,
                      placeholder: "e.g. +91 9876543210",
                    }}
                    containerStyle={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "none",
                    }}
                    buttonStyle={{
                      borderRadius: "0.75rem 0 0 0.75rem",
                      backgroundColor: "#f9fafb",
                      borderRight: formErrors.contact_number
                        ? "1px solid #ef4444"
                        : "1px solid #d1d5db",
                    }}
                    dropdownStyle={{
                      borderRadius: "0.75rem",
                    }}
                  />
                  {formErrors.contact_number && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.contact_number}
                    </p>
                  )}
                </div>

                {/* Company Email */}
                <div className="relative group">
                  <label
                    htmlFor="company_email"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    🏢 Company Email{" "}
                    <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="email"
                    id="company_email"
                    name="company_email"
                    value={formData.company_email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.company_email
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400`}
                    placeholder="e.g. john.doe@company.com"
                    autoComplete="organization-email"
                  />
                  {formErrors.company_email && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.company_email}
                    </p>
                  )}
                </div>

                {/* Personal Email */}
                <div className="relative group">
                  <label
                    htmlFor="personal_email"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    ✉️ Personal Email
                  </label>
                  <input
                    type="email"
                    id="personal_email"
                    name="personal_email"
                    value={formData.personal_email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.personal_email
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400`}
                    placeholder="e.g. john.doe@example.com"
                    autoComplete="email"
                  />
                  {formErrors.personal_email && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.personal_email}
                    </p>
                  )}
                </div>

                {/* Date of Birth */}
                <div className="relative group">
                  <label
                    htmlFor="date_of_birth"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    🎂 Date of Birth{" "}
                    <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="date"
                    id="date_of_birth"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.date_of_birth
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200`}
                  />
                  {formErrors.date_of_birth && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.date_of_birth}
                    </p>
                  )}
                </div>

                {/* Gender */}
                <div className="relative group">
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-700 mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    🚻 Gender <span className="text-red-700 ml-1">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.gender ? "border-red-500" : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none appearance-none transition-all duration-200`}
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700 top-7">
                    <svg
                      className="fill-current h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                  {formErrors.gender && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.gender}
                    </p>
                  )}
                </div>

                {/* Job Role */}
                <div className="relative group">
                  <label
                    htmlFor="job_role"
                    className="block text-sm font-medium text-gray-700 mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    💼 Job Role <span className="text-red-700 ml-1">*</span>
                  </label>
                  <select
                    id="job_role"
                    name="job_role"
                    value={formData.job_role}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.job_role ? "border-red-500" : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none appearance-none transition-all duration-200`}
                  >
                    <option value="">-- Select Job Role --</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.role_name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700 top-7">
                    <svg
                      className="fill-current h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                  {formErrors.job_role && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.job_role}
                    </p>
                  )}
                </div>

                {/* Designation */}
                <div className="relative group">
                  <label
                    htmlFor="designation"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    🎯 Designation <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    id="designation"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white border ${
                      formErrors.designation
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200 placeholder-gray-400`}
                    placeholder="e.g. Frontend Developer"
                  />
                  {formErrors.designation && (
                    <p className="text-red-500 text-xs mt-1 italic">
                      {formErrors.designation}
                    </p>
                  )}
                </div>

                {/* Date of Joining */}
                <div className="relative group">
                  <label
                    htmlFor="date_of_joining"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    📅 Date of Joining{" "}
                    <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="date"
                    id="date_of_joining"
                    name="date_of_joining"
                    value={formData.date_of_joining}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200"
                  />
                </div>

                {/* Probation End */}
                <div className="relative group">
                  <label
                    htmlFor="probation_end"
                    className="block text-sm text-gray-700 font-medium mb-1 transition-all duration-200 group-focus-within:text-blue-600"
                  >
                    ⏰ Probation End Date{" "}
                    <span className="text-red-700 ml-1">*</span>
                  </label>
                  <input
                    type="date"
                    id="probation_end"
                    name="probation_end"
                    value={formData.probation_end}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-200"
                  />
                </div>

                {/* Reporting To */}
                <select
                  id="reporting_to"
                  name="reporting_to"
                  value={formData.reporting_to}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-white border ${
                    formErrors.reporting_to ? "border-red-500" : "border-gray-300"
                  } rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none appearance-none transition-all duration-200`}
                >
                  <option value="">-- Select Reporting Manager --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.name}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* API Error Display */}
              {apiError && (
                <div className="text-red-600 font-semibold text-center mt-8 p-3 bg-red-50 rounded-lg border border-red-200">
                  {apiError}
                </div>
              )}

              {/* Submit Button */}
              <div className="flex mt-12 justify-center">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 px-12 rounded-full text-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 ease-in-out transform disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      {id ? "UPDATING..." : "ADDING..."}
                    </div>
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
