import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../header/Header";
import { fetchRoles, fetchReportingEmployees } from "../../utils/api";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

export default function PersonalInfoForm({ onNext, onPrev }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [existingData, setExistingData] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [headerContent, setHeaderContent] = useState("Loading...");
  const [buttonText, setButtonText] = useState("Loading...");
  const [empId, setId] = useState(null);
  const [isRestricted, setIsRestricted] = useState(false);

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

  const role_id = localStorage.getItem("role_id");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company");
  const token = localStorage.getItem("token");

  // Mandatory fields array
  const mandatoryFields = [
    "first_name",
    "last_name",
    "contact_number",
    "company_email",
    "date_of_birth",
    "gender",
    "job_role",
    "date_of_joining",
  ];

  const fetchLinks = async () => {
    try {
      const [roleData, employeeList] = await Promise.all([
        fetchRoles(token),
        fetchReportingEmployees(token),
      ]);

      setRoles(Array.isArray(roleData) ? roleData : []);

      // Handle the employeeList structure - it might be {status: 200, employees: []} or direct array
      let employeesArray = [];
      if (employeeList) {
        if (Array.isArray(employeeList)) {
          employeesArray = employeeList;
        } else if (
          employeeList.employees &&
          Array.isArray(employeeList.employees)
        ) {
          employeesArray = employeeList.employees;
        } else if (employeeList.data && Array.isArray(employeeList.data)) {
          employeesArray = employeeList.data;
        }
      }

      setEmployees(employeesArray);
      console.log("roleData:", roleData);
      console.log("employeeList:", employeeList);
      console.log("processed employees:", employeesArray);
    } catch (error) {
      console.error("Error fetching data:", error);
      setRoles([]);
      setEmployees([]);
    }
  };

  const fetchEmployee = async () => {
    if (!token) {
      setError("Unauthorized. Please login again.");
      setLoading(false);
      return;
    }

    if (id) {
      try {
        const response = await fetch(
          `http://localhost:8000/api/employees/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) throw new Error("Failed to fetch employee");

        const emp = await response.json();
        console.log("Employee Data:", emp);

        if (emp && emp.id) {
          setHeaderContent("UPDATE EMPLOYEE RECORDS");
          setButtonText("UPDATE");
          setIsRestricted(role_id === "3");
          setId(emp.id);
          setIsUpdating(true);
        } else {
          setHeaderContent("ADD NEW EMPLOYEE");
          setButtonText("ADD");
          setIsUpdating(false);
        }

        setFormData({
          first_name: emp.first_name || "",
          middle_name: emp.middle_name || "",
          last_name: emp.last_name || "",
          contact_number: emp.contact_number || "",
          company_email: emp.company_email || "",
          personal_email: emp.personal_email || "",
          date_of_birth: emp.date_of_birth || "",
          gender: emp.gender || "",
          job_role: emp.role_id || "",
          designation: emp.designation || "",
          date_of_joining: emp.date_of_joining || "",
          probation_end: emp.probation_end || "",
          reporting_to: emp.reporting_to || "",
        });

        setExistingData(emp);
      } catch (err) {
        console.error("Error loading employee:", err);
        setHeaderContent("ADD NEW EMPLOYEE");
        setButtonText("ADD");
        setError("Failed to load employee data.");
      }
    } else {
      setHeaderContent("ADD NEW EMPLOYEE");
      setButtonText("ADD");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchLinks();
    fetchEmployee();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear error when user starts typing
    if (error) setError("");
  };

  const validateForm = () => {
    const missingFields = [];

    mandatoryFields.forEach((field) => {
      if (!formData[field] || formData[field].toString().trim() === "") {
        missingFields.push(field.replace("_", " ").toUpperCase());
      }
    });

    if (missingFields.length > 0) {
      setError(
        `Please fill in all mandatory fields: ${missingFields.join(", ")}`
      );
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.company_email)) {
      setError("Please enter a valid company email address.");
      return false;
    }

    if (formData.personal_email && !emailRegex.test(formData.personal_email)) {
      setError("Please enter a valid personal email address.");
      return false;
    }

    // Phone validation (basic)
    const phoneRegex = /^[0-9]{10,}$/;
    if (!phoneRegex.test(formData.contact_number.replace(/[^0-9]/g, ""))) {
      setError("Please enter a valid contact number (at least 10 digits).");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Unauthorized. Please login again.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    console.log("Id in submit:", id);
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
        const result = await response.json();
        console.log("Success:", result);

        if (isCompany) {
          Swal.fire({
            title: "Success!",
            text: id
              ? "Employee record updated successfully."
              : "Employee created successfully.",
            icon: "success",
            confirmButtonText: "OK",
          }).then(() => {
            navigate("/employee-details");
          });
        }

        // Reset form if creating new
        if (!id) {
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
        }

        if (onNext) onNext();
        setSuccess(
          isUpdating ? "Employee details updated." : "Employee details added."
        );
      } else {
        const errorData = await response.json();
        const message =
          errorData?.message || errorData?.error || "Something went wrong.";
        throw new Error(message);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Server error");

      Swal.fire({
        title: "Error!",
        text: err.message || "There was a problem connecting to the server.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-500 text-lg">Loading employee data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mt-8 bg-white shadow-xl border border-gray-200 rounded-3xl px-10 py-12">
        <h2 className="text-4xl font-extrabold text-center text-blue-700 mb-10">
          {headerContent}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-12">
          <div>
            <SectionTitle title="Personal Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-4">
              <Input
                label="First Name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required={true}
              />
              <Input
                label="Middle Name"
                name="middle_name"
                value={formData.middle_name}
                onChange={handleChange}
                required={false}
              />
              <Input
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required={true}
              />
              <Input
                label="Contact Number"
                name="contact_number"
                value={formData.contact_number}
                onChange={handleChange}
                required={true}
              />
              <Input
                label="Company Email"
                name="company_email"
                type="email"
                value={formData.company_email}
                onChange={handleChange}
                disabled={isRestricted}
                required={true}
              />
              <Input
                label="Personal Email"
                name="personal_email"
                type="email"
                value={formData.personal_email}
                onChange={handleChange}
                required={false}
              />
              <Input
                type="date"
                label="Date of Birth"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                required={true}
              />
              <Select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={["Male", "Female", "Other"]}
                required={true}
              />
            </div>
          </div>

          <div>
            <SectionTitle title="Job Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-4">
              <Select
                label="Job Role"
                name="job_role"
                value={formData.job_role}
                onChange={handleChange}
                options={
                  Array.isArray(roles) && roles.length > 0
                    ? roles.map((r) => ({
                        label: r.role_name || r.name || "Unknown Role",
                        value: r.id,
                      }))
                    : []
                }
                disabled={isRestricted}
                required={true}
                emptyMessage="No job roles available"
              />
              <Input
                label="Designation"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                required={false}
                disabled={isRestricted}
              />
              <Input
                type="date"
                label="Date of Joining"
                name="date_of_joining"
                value={formData.date_of_joining}
                onChange={handleChange}
                required={true}
              />
              <Input
                type="date"
                label="Probation End Date"
                name="probation_end"
                value={formData.probation_end}
                onChange={handleChange}
                required={false}
              />
              <Select
                label="Reporting To"
                name="reporting_to"
                value={formData.reporting_to}
                onChange={handleChange}
                options={
                  Array.isArray(employees) && employees.length > 0
                    ? employees.map((emp) => ({
                        label: `${
                          emp.name || `${emp.first_name} ${emp.last_name}`
                        }`.trim(),
                        value: `${
                          emp.name || `${emp.first_name} ${emp.last_name}`
                        }`.trim(),
                      }))
                    : []
                }
                disabled={isRestricted}
                emptyMessage="No reporting employees available"
              />
            </div>
          </div>

          <div className="flex justify-between mt-8">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Previous
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ml-auto"
            >
              {buttonText}
            </button>
          </div>

          {error && (
            <div className="text-center p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 font-semibold">{error}</p>
            </div>
          )}
          {success && (
            <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-600 font-semibold">{success}</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled = false,
  required = false,
}) => (
  <div>
    <label className="block text-sm text-gray-700 font-medium mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>

    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      required={required}
      className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
    />
  </div>
);

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  disabled = false,
  required = false,
  emptyMessage = "No options available",
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {required && <span className="text-red-500">*</span>}
      {label}
    </label>
    <select
      name={name}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      required={required}
      className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
    >
      <option value="">-- Select {label} --</option>
      {Array.isArray(options) && options.length > 0 ? (
        options.map((option, index) => (
          <option
            key={`${
              typeof option === "string" ? option : option.value
            }-${index}`}
            value={typeof option === "string" ? option : option.value}
          >
            {typeof option === "string" ? option : option.label}
          </option>
        ))
      ) : (
        <option value="" disabled className="text-gray-400">
          {emptyMessage}
        </option>
      )}
    </select>
  </div>
);

const SectionTitle = ({ title }) => (
  <h3 className="text-2xl font-semibold text-gray-800 border-b-2 border-blue-100 pb-2 mb-4">
    {title}
  </h3>
);
