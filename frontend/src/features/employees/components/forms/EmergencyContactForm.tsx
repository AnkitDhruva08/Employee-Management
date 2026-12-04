import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { User, HeartHandshake, Phone, ArrowLeft, ArrowRight } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { toast } from "@/shared/components/feedback/Toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const EmergencyContactForm = ({ onNext, onPrev }: any) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [emergencyData, setEmergencyData] = useState({
    employee_id: id || "",
    emergency_name: "",
    emergency_relation: "",
    emergency_contact: "",
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchEmergencyDetails = async () => {
    if (!id) { setLoading(false); return; }
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee-emergency-details/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch emergency contact data");
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        const emergency = data[0];
        setEmergencyData({
          employee_id: id,
          emergency_name: emergency.emergency_name || "",
          emergency_relation: emergency.emergency_relation || "",
          emergency_contact: emergency.emergency_contact || "",
        });
        setIsUpdating(true);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error", "Failed to load emergency contact data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmergencyDetails(); }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmergencyData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (phone) => {
    setEmergencyData((prev) => ({ ...prev, emergency_contact: phone }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!emergencyData.emergency_name.trim() || !emergencyData.emergency_relation || !emergencyData.emergency_contact.trim()) {
      toast.error("Required Fields Missing", "Please complete all mandatory parameters before moving forward.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(emergencyData).forEach((key) => formData.append(key, emergencyData[key]));

      const url = isUpdating
        ? `${API_BASE_URL}/employee-emergency-details/${id}/`
        : `${API_BASE_URL}/employee-emergency-details/`;

      const response = await fetch(url, {
        method: isUpdating ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.detail || `Error: ${response.status}`);
      }

      toast.success("Saved Successfully", "Emergency tracking credentials verified.");
      setIsUpdating(true);
      if (onNext) setTimeout(() => onNext(), 800);
    } catch (err) {
      toast.error("Submission Failed", err.message || "Could not synchronize emergency files.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] bg-white">
        <div className="w-10 h-10 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
        <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">Synchronizing Node Registry...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
      
      {/* Header Info Context */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
          EH
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
          {isUpdating ? "Update Emergency Details" : "Add Emergency Details"}
        </h2>
        <p className="text-neutral-400 text-xs mt-1">
          Maintain active fail-safe parameters and primary backup communication profiles
        </p>
      </div>

      <div className="space-y-10">
        <div>
          <SectionTitle title="Emergency Contact Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">

            {/* Name input module */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <span>Primary Name <span className="text-red-500">*</span></span>
              </label>
              <input
                type="text"
                name="emergency_name"
                value={emergencyData.emergency_name}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="e.g. Jane Doe"
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            {/* Structured Contact input module */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                <span>Contact Number <span className="text-red-500">*</span></span>
              </label>
              <PhoneInput
                country={"in"}
                value={emergencyData.emergency_contact}
                onChange={handlePhoneChange}
                inputProps={{ name: "emergency_contact", id: "emergency_contact" }}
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
                dropdownStyle={{
                  backgroundColor: "#ffffff",
                  color: "#404040",
                  border: "1px solid #e5e5e5",
                  borderRadius: "0.75rem",
                }}
              />
            </div>

            {/* Select dropdown configuration module */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <HeartHandshake className="w-3.5 h-3.5 text-neutral-400" />
                <span>Relation Status <span className="text-red-500">*</span></span>
              </label>
              <div className="relative">
                <select
                  name="emergency_relation"
                  value={emergencyData.emergency_relation}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer appearance-none"
                >
                  <option value="">Select Relation</option>
                  <option value="parent">Parent</option>
                  <option value="spouse">Spouse</option>
                  <option value="sibling">Sibling</option>
                  <option value="child">Child</option>
                  <option value="friend">Friend</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

          </div>
        </div>

        {/* ── Action Navigation Bar ── */}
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
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            Save & Continue <ArrowRight className="w-4 h-4" />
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

export default EmergencyContactForm;