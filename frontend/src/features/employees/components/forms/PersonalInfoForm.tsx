import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "@/shared/components/feedback/Toast";
import { Card, Field, PageLoader } from "@/shared/components/ui";
import { fetchRoles, fetchReportingEmployees } from "@/shared/api";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { ArrowRight, ArrowLeft } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PersonalInfoForm = ({ onNext, onPrev }: any) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [headerContent, setHeaderContent] = useState("Loading...");
  const [buttonText, setButtonText] = useState("Loading...");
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
  const isCompany = localStorage.getItem("is_company");
  const token = localStorage.getItem("token");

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

      let employeesArray: any[] = [];
      if (employeeList) {
        if (Array.isArray(employeeList)) {
          employeesArray = employeeList;
        } else if (employeeList.employees && Array.isArray(employeeList.employees)) {
          employeesArray = employeeList.employees;
        } else if (employeeList.data && Array.isArray(employeeList.data)) {
          employeesArray = employeeList.data;
        }
      }
      setEmployees(employeesArray);
    } catch (error) {
      console.error("Error fetching dependencies:", error);
      setRoles([]);
      setEmployees([]);
    }
  };

  const fetchEmployee = async () => {
    if (!token) {
      toast.error("Unauthorized", "Please log in again.");
      setLoading(false);
      return;
    }

    if (id) {
      try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch employee");

        const emp = await response.json();

        if (emp && emp.id) {
          setHeaderContent("Update Employee Records");
          setButtonText("Update Record");
          setIsRestricted(role_id === "3");
          setIsUpdating(true);
        } else {
          setHeaderContent("Add New Employee");
          setButtonText("Save Employee");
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
      } catch (err) {
        console.error("Error loading employee:", err);
        setHeaderContent("Add New Employee");
        setButtonText("Save Employee");
        toast.error("Error", "Failed to load employee data.");
      }
    } else {
      setHeaderContent("Add New Employee");
      setButtonText("Save Employee");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLinks();
    fetchEmployee();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, contact_number: value }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const validateForm = () => {
    const missingFields: any[] = [];
    mandatoryFields.forEach((field) => {
      if (!formData[field] || formData[field].toString().trim() === "") {
        missingFields.push(field.replace("_", " ").toUpperCase());
      }
    });

    if (missingFields.length > 0) {
      toast.error("Required Fields Missing", `Please fill in: ${missingFields.join(", ")}`);
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.company_email)) {
      toast.error("Invalid Email", "Please enter a valid company email address.");
      return false;
    }

    if (formData.personal_email && !emailRegex.test(formData.personal_email)) {
      toast.error("Invalid Email", "Please enter a valid personal email address.");
      return false;
    }

    const cleanPhone = formData.contact_number.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Invalid Contact", "Please enter a valid contact number (at least 10 digits).");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!token) {
      toast.error("Unauthorized", "Please log in again.");
      return;
    }

    if (!validateForm()) return;

    setLoading(true);
    const method = id ? "PUT" : "POST";
    const url = id ? `${API_BASE_URL}/employees/${id}/` : `${API_BASE_URL}/employees/`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        if (isCompany) {
          toast.success(
            "Success!",
            id ? "Employee record updated successfully." : "Employee created successfully."
          );
          setTimeout(() => navigate("/employee-details"), 1500);
        }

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
      } else {
        const message = result?.message || result?.error || "Registration update workflow failed.";
        toast.error("Action Failed", message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Server Error", "There was a problem connecting to the workspace context.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <PageLoader label="Loading record data…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink-900">{headerContent}</h3>
        <p className="mt-0.5 text-sm text-ink-500">Complete the employee's personal and job information.</p>
      </div>

      <div className="space-y-6">
        {/* ── Personal Information Section ── */}
        <Card title="Personal information">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            <LightInput
              label="First Name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
            />
            <LightInput
              label="Middle Name"
              name="middle_name"
              value={formData.middle_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
            <LightInput
              label="Last Name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
            />
            
            {/* Standardized Phone Module Container */}
            <Field label="Contact number" required>
              <PhoneInput
                country={"in"}
                value={formData.contact_number}
                onChange={handlePhoneChange}
                inputProps={{ name: "contact_number", id: "contact_number" }}
                inputStyle={{
                  width: "100%",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e1e5ef",
                  borderRadius: "0.75rem",
                  color: "#3b4157",
                  fontSize: "0.875rem",
                  padding: "10px 12px 10px 48px",
                  height: "auto",
                }}
                buttonStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e1e5ef",
                  borderRight: "1px solid #e1e5ef",
                  borderRadius: "0.75rem 0 0 0.75rem",
                }}
              />
            </Field>

            <LightInput
              label="Company Email"
              name="company_email"
              type="email"
              value={formData.company_email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={isRestricted}
              required={true}
              placeholder="name@company.com"
            />
            <LightInput
              label="Personal Email"
              name="personal_email"
              type="email"
              value={formData.personal_email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="name@example.com"
            />
            <LightInput
              type="date"
              label="Date of Birth"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
            />
            <LightSelect
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              options={["Male", "Female", "Other"]}
              required={true}
            />
          </div>
        </Card>

        {/* ── Job Information Section ── */}
        <Card title="Job information">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            <LightSelect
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
              emptyMessage="No roles initialized"
            />
            <LightInput
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={isRestricted}
              placeholder="Senior Engineer"
            />
            <LightInput
              type="date"
              label="Date of Joining"
              name="date_of_joining"
              value={formData.date_of_joining}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
            />
            <LightInput
              type="date"
              label="Probation End Date"
              name="probation_end"
              value={formData.probation_end}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
            <LightSelect
              label="Reporting To"
              name="reporting_to"
              value={formData.reporting_to}
              onChange={handleChange}
              options={
                Array.isArray(employees) && employees.length > 0
                  ? employees.map((emp) => ({
                      label: `${emp.name || `${emp.first_name} ${emp.last_name}`}`.trim(),
                      value: `${emp.name || `${emp.first_name} ${emp.last_name}`}`.trim(),
                    }))
                  : []
                }
              disabled={isRestricted}
              emptyMessage="No reporting employees active"
            />
          </div>
        </Card>

        {/* ── Action Footers ── */}
        <div className="flex items-center justify-between">
          {onPrev ? (
            <button type="button" onClick={onPrev} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Previous
            </button>
          ) : (
            <div />
          )}
          <button type="button" onClick={handleSubmit} className="btn-primary">
            {buttonText} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const LightInput = ({ label, name, value, onChange, onKeyDown, type = "text", disabled = false, required = false, placeholder }: any) => (
  <Field label={label} required={required}>
    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      onKeyDown={onKeyDown}
      disabled={disabled}
      placeholder={placeholder || ""}
      className="form-input"
    />
  </Field>
);

const LightSelect = ({ label, name, value, onChange, options = [], disabled = false, required = false, emptyMessage = "No options available" }: any) => (
  <Field label={label} required={required}>
    <select name={name} value={value || ""} onChange={onChange} disabled={disabled} className="form-input cursor-pointer">
      <option value="">Select {label}</option>
      {Array.isArray(options) && options.length > 0 ? (
        options.map((option, index) => (
          <option
            key={`${typeof option === "string" ? option : option.value}-${index}`}
            value={typeof option === "string" ? option : option.value}
          >
            {typeof option === "string" ? option : option.label}
          </option>
        ))
      ) : (
        <option value="" disabled>
          {emptyMessage}
        </option>
      )}
    </select>
  </Field>
);

export default PersonalInfoForm;