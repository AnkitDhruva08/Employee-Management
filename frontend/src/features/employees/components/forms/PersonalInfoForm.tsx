import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "@/shared/components/feedback/Toast";
import Header from "@/shared/layouts/Header";
import { fetchRoles, fetchReportingEmployees } from "@/shared/api";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { User, Mail, Calendar, Phone, Briefcase, Users, Star, ArrowRight, ArrowLeft } from "lucide-react";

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
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-neutral-50">
        <div className="w-10 h-10 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
        <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">Loading Record Data...</p>
      </div>
    );
  }

  return (
    <div className="w-full  mx-auto bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
      
      {/* Header Context */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
          EH
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
          {headerContent}
        </h2>
        <p className="text-neutral-400 text-xs mt-1">
          Complete individual metrics and baseline architectural assignments
        </p>
      </div>

      <div className="space-y-10">
        {/* ── Personal Information Section ── */}
        <div>
          <SectionTitle title="Personal Information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">
            <LightInput
              label="First Name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
              icon={<User className="w-3.5 h-3.5" />}
            />
            <LightInput
              label="Middle Name"
              name="middle_name"
              value={formData.middle_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              icon={<User className="w-3.5 h-3.5" />}
            />
            <LightInput
              label="Last Name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required={true}
              icon={<User className="w-3.5 h-3.5" />}
            />
            
            {/* Standardized Phone Module Container */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                <span>Contact Number <span className="text-red-500">*</span></span>
              </label>
              <PhoneInput
                country={"in"}
                value={formData.contact_number}
                onChange={handlePhoneChange}
                inputProps={{ name: "contact_number", id: "contact_number" }}
                inputStyle={{
                  width: "100%",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e5e5",
                  borderRadius: "0.75rem",
                  color: "#404040",
                  fontSize: "0.875rem",
                  padding: "10px 12px 10px 48px",
                  height: "auto",
                }}
                buttonStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e5e5",
                  borderRight: "1px solid #e5e5e5",
                  borderRadius: "0.75rem 0 0 0.75rem",
                }}
              />
            </div>

            <LightInput
              label="Company Email"
              name="company_email"
              type="email"
              value={formData.company_email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={isRestricted}
              required={true}
              icon={<Mail className="w-3.5 h-3.5" />}
              placeholder="name@company.com"
            />
            <LightInput
              label="Personal Email"
              name="personal_email"
              type="email"
              value={formData.personal_email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              icon={<Mail className="w-3.5 h-3.5" />}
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
              icon={<Calendar className="w-3.5 h-3.5" />}
            />
            <LightSelect
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              options={["Male", "Female", "Other"]}
              required={true}
              icon={<User className="w-3.5 h-3.5" />}
            />
          </div>
        </div>

        {/* ── Job Information Section ── */}
        <div>
          <SectionTitle title="Job Information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">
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
              icon={<Star className="w-3.5 h-3.5" />}
            />
            <LightInput
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={isRestricted}
              icon={<Briefcase className="w-3.5 h-3.5" />}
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
              icon={<Calendar className="w-3.5 h-3.5" />}
            />
            <LightInput
              type="date"
              label="Probation End Date"
              name="probation_end"
              value={formData.probation_end}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              icon={<Calendar className="w-3.5 h-3.5" />}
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
              icon={<Users className="w-3.5 h-3.5" />}
            />
          </div>
        </div>

        {/* ── Action Footers ── */}
        <div className="flex justify-between items-center pt-6 border-t border-neutral-100 mt-4">
          {onPrev ? (
            <button
              type="button"
              onClick={onPrev}
              className="px-5 py-2.5 bg-white text-neutral-500 border border-neutral-200 rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-neutral-50 hover:text-neutral-700 transition flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={handleSubmit}
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            {buttonText} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

{/* ── Component Elements Shared Modules ── */}
const SectionTitle = ({ title }: any) => (
  <div className="flex items-center gap-3">
    <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider">
      {title}
    </h3>
    <div className="flex-1 h-px bg-neutral-100" />
  </div>
);

const LightInput = ({
  label,
  name,
  value,
  onChange,
  onKeyDown,
  type = "text",
  disabled = false,
  required = false,
  icon,
  placeholder,
}: any) => (
  <div>
    <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
      {icon && <span className="text-neutral-400">{icon}</span>}
      <span>{label} {required && <span className="text-red-500">*</span>}</span>
    </label>
    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      onKeyDown={onKeyDown}
      disabled={disabled}
      placeholder={placeholder || ""}
      className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
    />
  </div>
);

const LightSelect = ({
  label,
  name,
  value,
  onChange,
  options = [],
  disabled = false,
  required = false,
  emptyMessage = "No options available",
  icon,
}: any) => (
  <div>
    <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
      {icon && <span className="text-neutral-400">{icon}</span>}
      <span>{label} {required && <span className="text-red-500">*</span>}</span>
    </label>
    <select
      name={name}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer appearance-none"
    >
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
  </div>
);


export default PersonalInfoForm;