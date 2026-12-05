import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, Field, PageLoader } from "@/shared/components/ui";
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
      <div className="card">
        <PageLoader label="Loading emergency contact…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink-900">{isUpdating ? "Update emergency contact" : "Add emergency contact"}</h3>
        <p className="mt-0.5 text-sm text-ink-500">Who should we reach in case of an emergency?</p>
      </div>

      <Card title="Emergency contact details">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          <Field label="Name" required>
            <input
              type="text"
              name="emergency_name"
              value={emergencyData.emergency_name}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Jane Doe"
              className="form-input"
            />
          </Field>

          <Field label="Contact number" required>
            <PhoneInput
              country={"in"}
              value={emergencyData.emergency_contact}
              onChange={handlePhoneChange}
              inputProps={{ name: "emergency_contact", id: "emergency_contact" }}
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

          <Field label="Relation" required>
            <select
              name="emergency_relation"
              value={emergencyData.emergency_relation}
              onChange={handleChange}
              className="form-input cursor-pointer"
            >
              <option value="">Select relation</option>
              <option value="parent">Parent</option>
              <option value="spouse">Spouse</option>
              <option value="sibling">Sibling</option>
              <option value="child">Child</option>
              <option value="friend">Friend</option>
              <option value="other">Other</option>
            </select>
          </Field>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>
        <button type="button" onClick={handleSubmit} className="btn-primary">
          Save & continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default EmergencyContactForm;
