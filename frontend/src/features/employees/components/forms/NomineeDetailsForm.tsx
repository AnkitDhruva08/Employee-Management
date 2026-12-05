import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, Field, PageLoader } from "@/shared/components/ui";
import { fetchDashboardLink, fetchDashboard } from "@/shared/api";
import { useNavigate, useParams } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { toast } from "@/shared/components/feedback/Toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const NomineeDetailsForm = ({ onNext, onPrev }: any) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nomineeData, setNomineeData] = useState({
    employee_id: id || null,
    nominee_name: "",
    nominee_dob: "",
    nominee_contact: "",
    nominee_relation: "",
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, any>>({});

  const token = localStorage.getItem("token");

  const fetchNomineeDetails = async () => {
    setLoading(true);
    if (id) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/employee-nominee-details/${id}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.length > 0) {
            const nominee = data[0];
            setNomineeData({
              employee_id: id,
              nominee_name:     nominee.nominee_name     || "",
              nominee_dob:      nominee.nominee_dob      || "",
              nominee_contact:  nominee.nominee_contact  || "",
              nominee_relation: nominee.nominee_relation || "",
            });
            setIsUpdating(true);
          } else {
            setIsUpdating(false);
          }
        } else {
          setIsUpdating(false);
        }
      } catch (err) {
        console.error("Error fetching nominee details:", err);
        toast.error("Fetch Error", "Failed to load nominee allocation details.");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchDashboardLink(token);
        await fetchDashboard(token);
        await fetchNomineeDetails();
      } catch (err) {
        console.error(err);
        toast.error("Initialization Error", "Failed to load necessary form dependencies.");
        setLoading(false);
      }
    };
    loadData();
  }, [token, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNomineeData({ ...nomineeData, [name]: value });
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneChange = (phone) => {
    setNomineeData((prev) => ({ ...prev, nominee_contact: phone }));
    setFormErrors((prev) => ({ ...prev, nominee_contact: "" }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const validateForm = () => {
    let errors: Record<string, any> = {};
    let isValid = true;
    if (!nomineeData.nominee_name.trim())    { errors.nominee_name     = "Nominee name is required.";    isValid = false; }
    if (!nomineeData.nominee_dob)            { errors.nominee_dob      = "Date of birth is required.";   isValid = false; }
    if (!nomineeData.nominee_contact.trim()) { errors.nominee_contact  = "Contact number is required.";  isValid = false; }
    if (!nomineeData.nominee_relation)       { errors.nominee_relation = "Relation status is required."; isValid = false; }
    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Validation Error", "Please fill in all required parameters before submitting.");
      return;
    }
    setLoading(true);

    try {
      const payload = {
        employee_id:      nomineeData.employee_id,
        nominee_name:     nomineeData.nominee_name,
        nominee_dob:      nomineeData.nominee_dob,
        nominee_contact:  nomineeData.nominee_contact,
        nominee_relation: nomineeData.nominee_relation,
      };

      const url = isUpdating
        ? `${API_BASE_URL}/employee-nominee-details/${id}/`
        : `${API_BASE_URL}/employee-nominee-details/`;

      const response = await fetch(url, {
        method: isUpdating ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();
      if (!response.ok) throw new Error(responseData?.error || responseData?.detail || "Failed to save details.");

      toast.success("Saved Successfully", "Nominee asset protection records verified.");
      setIsUpdating(true);
      if (onNext) setTimeout(() => onNext(), 800);
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("Submission Failure", err.message || "Failed to commit nominee records.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <PageLoader label="Loading nominee details…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink-900">{isUpdating ? "Update nominee" : "Add nominee"}</h3>
        <p className="mt-0.5 text-sm text-ink-500">Beneficiary details for statutory records.</p>
      </div>

      <Card title="Nominee details">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          <Field label="Legal full name" required error={formErrors.nominee_name}>
            <input
              type="text"
              name="nominee_name"
              value={nomineeData.nominee_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="e.g. John Doe"
              className={`form-input ${formErrors.nominee_name ? "!border-red-300" : ""}`}
            />
          </Field>

          <Field label="Date of birth" required error={formErrors.nominee_dob}>
            <input
              type="date"
              name="nominee_dob"
              value={nomineeData.nominee_dob}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className={`form-input ${formErrors.nominee_dob ? "!border-red-300" : ""}`}
            />
          </Field>

          <Field label="Contact number" required error={formErrors.nominee_contact}>
            <PhoneInput
              country={"in"}
              value={nomineeData.nominee_contact}
              onChange={handlePhoneChange}
              inputProps={{ name: "nominee_contact", id: "nominee_contact" }}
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
                borderRadius: "0.75rem 0 0 0.75rem",
              }}
              dropdownStyle={{ borderRadius: "0.75rem" }}
            />
          </Field>

          <Field label="Relation" required error={formErrors.nominee_relation}>
            <select
              name="nominee_relation"
              value={nomineeData.nominee_relation}
              onChange={handleChange}
              className={`form-input cursor-pointer ${formErrors.nominee_relation ? "!border-red-300" : ""}`}
            >
              <option value="">Select relation</option>
              <option value="parent">Parent</option>
              <option value="spouse">Spouse</option>
              <option value="sibling">Sibling</option>
              <option value="child">Child</option>
            </select>
          </Field>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>
        <button type="button" onClick={handleSubmit} disabled={loading} className="btn-primary">
          {isUpdating ? "Save changes" : "Save & continue"} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default NomineeDetailsForm;
