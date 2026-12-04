import { useEffect, useState } from "react";
import { User, Calendar, HeartHandshake, Phone, ArrowLeft, ArrowRight } from "lucide-react";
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
      <div className="flex flex-col items-center justify-center min-h-[350px] bg-white">
        <div className="w-10 h-10 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
        <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">Synchronizing Node Data...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
      
      {/* Header contextual frame */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
          ND
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
          {isUpdating ? "Update Nominee Allocation" : "Add Nominee Allocation"}
        </h2>
        <p className="text-neutral-400 text-xs mt-1">
          Maintain active statutory allocations, legal tracking beneficiaries, and dependent parameters
        </p>
      </div>

      <div className="space-y-10">
        <div>
          <SectionTitle title="Nominee Designation" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">

            {/* Legal Full Name */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <span>Legal Full Name <span className="text-red-500">*</span></span>
              </label>
              <input
                type="text"
                name="nominee_name"
                value={nomineeData.nominee_name}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="e.g. John Doe"
                className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none transition ${
                  formErrors.nominee_name ? "border-red-500 focus:border-red-500" : "border-neutral-200 focus:border-blue-500"
                }`}
              />
              {formErrors.nominee_name && (
                <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1"><span>⚠</span> {formErrors.nominee_name}</p>
              )}
            </div>

            {/* Date of Birth Input */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span>Date of Birth <span className="text-red-500">*</span></span>
              </label>
              <input
                type="date"
                name="nominee_dob"
                value={nomineeData.nominee_dob}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none transition selection:bg-blue-600 ${
                  formErrors.nominee_dob ? "border-red-500 focus:border-red-500" : "border-neutral-200 focus:border-blue-500"
                }`}
              />
              {formErrors.nominee_dob && (
                <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1"><span>⚠</span> {formErrors.nominee_dob}</p>
              )}
            </div>

            {/* Phone input container matching workspace fields */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                <span>Contact Number <span className="text-red-500">*</span></span>
              </label>
              <div className="phone-input-wrapper">
                <PhoneInput
                  country={"in"}
                  value={nomineeData.nominee_contact}
                  onChange={handlePhoneChange}
                  inputProps={{ name: "nominee_contact", id: "nominee_contact" }}
                  inputStyle={{
                    width: "100%",
                    backgroundColor: "#ffffff",
                    border: formErrors.nominee_contact ? "1px solid #ef4444" : "1px solid #e5e5e5",
                    borderRadius: "0.75rem",
                    color: "#404040",
                    fontSize: "0.875rem",
                    padding: "10px 12px 10px 48px",
                    height: "auto",
                  }}
                  buttonStyle={{
                    backgroundColor: "#ffffff",
                    border: formErrors.nominee_contact ? "1px solid #ef4444" : "1px solid #e5e5e5",
                    borderRight: "1px solid #e5e5e5",
                    borderRadius: "0.75rem 0 0 0.75rem",
                  }}
                  dropdownStyle={{
                    backgroundColor: "#ffffff",
                    color: "#404040",
                    border: "1px solid #e5e5e5",
                    borderRadius: "0.75rem",
                  }}
                />
              </div>
              {formErrors.nominee_contact && (
                <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1"><span>⚠</span> {formErrors.nominee_contact}</p>
              )}
            </div>

            {/* Relation dropdown alignment */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <HeartHandshake className="w-3.5 h-3.5 text-neutral-400" />
                <span>Relation Status <span className="text-red-500">*</span></span>
              </label>
              <select
                name="nominee_relation"
                value={nomineeData.nominee_relation}
                onChange={handleChange}
                className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none transition cursor-pointer appearance-none ${
                  formErrors.nominee_relation ? "border-red-500 focus:border-red-500" : "border-neutral-200 focus:border-blue-500"
                }`}
              >
                <option value="">Select Relation</option>
                <option value="parent">Parent</option>
                <option value="spouse">Spouse</option>
                <option value="sibling">Sibling</option>
                <option value="child">Child</option>
              </select>
              {formErrors.nominee_relation && (
                <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1"><span>⚠</span> {formErrors.nominee_relation}</p>
              )}
            </div>

          </div>
        </div>

        {/* ── Operational Footers ── */}
        <div className="flex justify-between items-center pt-6 border-t border-neutral-100 mt-4">
          <button
            type="button"
            onClick={onPrev}
            className="px-5 py-2.5 bg-white text-neutral-500 border border-neutral-200 rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-neutral-50 hover:text-neutral-700 transition flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Previous Step
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            {isUpdating ? "Save Changes" : "Complete Profiling"} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const SectionTitle = ({ title }: any) => (
  <div className="flex items-center gap-3">
    <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider">
      {title}
    </h3>
    <div className="flex-1 h-px bg-neutral-100" />
  </div>
);

export default NomineeDetailsForm;