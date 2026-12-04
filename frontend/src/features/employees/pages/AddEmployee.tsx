import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "@/shared/components/feedback/Toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, Field, PageLoader, Spinner } from "@/shared/components/ui";
import { fetchRoles, fetchReportingEmployees } from "@/shared/api";

import { BACKEND_URL } from "@/config";

const AddEmployee = () => {
  const navigate = useNavigate();
  const { id } = useParams();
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
      const userRoles = await fetchRoles(token);
      const employeeList = await fetchReportingEmployees(token);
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

  const title = id ? "Edit employee" : "Add employee";

  if (loading && id && Object.keys(formData).every((key) => !formData[key])) {
    return (
      <AppShell title="Employees">
        <PageLoader label="Loading employee data…" />
      </AppShell>
    );
  }

  return (
    <AppShell title="Employees">
      <PageHeader
        breadcrumbs={[{ label: "Employees", to: "/employee-details" }, { label: title }]}
        title={headerContent}
        description="Fill in the personal and employment details below."
      />

      <div className="mx-auto max-w-5xl">
        {apiError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{apiError}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Personal information" description="Basic identity and contact details.">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
              <Field label="First name" required error={formErrors.first_name}>
              <input type="text" id="first_name" name="first_name" value={formData.first_name} onChange={handleChange} className="form-input" placeholder="e.g. John" autoComplete="given-name" />
            </Field>
            <Field label="Middle name" error={formErrors.middle_name}>
              <input type="text" id="middle_name" name="middle_name" value={formData.middle_name} onChange={handleChange} className="form-input" placeholder="e.g. David" autoComplete="additional-name" />
            </Field>
            <Field label="Last name" required error={formErrors.last_name}>
              <input type="text" id="last_name" name="last_name" value={formData.last_name} onChange={handleChange} className="form-input" placeholder="e.g. Doe" autoComplete="family-name" />
            </Field>
            <Field label="Contact number" required error={formErrors.contact_number}>
              <PhoneInput
                country={"in"}
                value={formData.contact_number}
                onChange={handlePhoneChange}
                inputProps={{
                  id: "contact_number",
                  name: "contact_number",
                  className: `form-input !pl-14 ${formErrors.contact_number ? "!border-red-300" : ""}`,
                  placeholder: "e.g. +91 9876543210",
                }}
                containerStyle={{ width: "100%", border: "none" }}
                buttonStyle={{
                  borderRadius: "0.75rem 0 0 0.75rem",
                  backgroundColor: "#f6f7fb",
                  border: formErrors.contact_number ? "1px solid #fca5a5" : "1px solid #e1e5ef",
                }}
                dropdownStyle={{ borderRadius: "0.75rem" }}
              />
            </Field>
            <Field label="Company email" required error={formErrors.company_email}>
              <input type="email" id="company_email" name="company_email" value={formData.company_email} onChange={handleChange} className="form-input" placeholder="e.g. john@company.com" />
            </Field>
            <Field label="Personal email" error={formErrors.personal_email}>
              <input type="email" id="personal_email" name="personal_email" value={formData.personal_email} onChange={handleChange} className="form-input" placeholder="e.g. john@gmail.com" />
            </Field>
            <Field label="Date of birth" required error={formErrors.date_of_birth}>
              <input type="date" id="date_of_birth" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} className="form-input" />
            </Field>
            <Field label="Gender" required error={formErrors.gender}>
              <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="form-input">
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            </div>
          </Card>

          <Card title="Employment information" description="Role, reporting line and key dates.">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
            <Field label="Job role" required error={formErrors.job_role}>
              <select id="job_role" name="job_role" value={formData.job_role} onChange={handleChange} className="form-input">
                <option value="">Select job role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.role_name}</option>
                ))}
              </select>
            </Field>
            <Field label="Designation" required error={formErrors.designation}>
              <input type="text" id="designation" name="designation" value={formData.designation} onChange={handleChange} className="form-input" placeholder="e.g. Frontend Developer" />
            </Field>
            <Field label="Reporting manager" error={formErrors.reporting_to}>
              <select id="reporting_to" name="reporting_to" value={formData.reporting_to} onChange={handleChange} className="form-input">
                <option value="">Select reporting manager</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.name}>{emp.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Date of joining" required error={formErrors.date_of_joining}>
              <input type="date" id="date_of_joining" name="date_of_joining" value={formData.date_of_joining} onChange={handleChange} className="form-input" />
            </Field>
            <Field label="Probation end date" required error={formErrors.probation_end}>
              <input type="date" id="probation_end" name="probation_end" value={formData.probation_end} onChange={handleChange} className="form-input" />
            </Field>
            </div>
          </Card>

          <div className="flex justify-end pb-6">
            <button type="submit" disabled={loading} className="btn-primary px-6">
              {loading ? (
                <>
                  <Spinner /> {id ? "Updating…" : "Adding…"}
                </>
              ) : (
                buttonText
              )}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};

export default AddEmployee;
