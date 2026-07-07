import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FileUpload from "../components/File/FileUpload";
import PhoneInput from "react-phone-input-2";
import { toast } from "../components/Toast";
import "react-phone-input-2/lib/style.css";
import { Eye, EyeOff, Building, Users, Mail, Phone, Image, MapPin, Globe } from "lucide-react";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    team_size: "",
    email: "",
    password: "",
    confirm_password: "",
    street_address: "",
    city: "",
    state_province: "",
    zip_code: "",
    country: "",
    contact_number: "",
    company_logo: null,
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem("token");
    sessionStorage.clear();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    setFormErrors((prevErrors) => ({ ...prevErrors, [name]: null }));
    if (name === "password" && formErrors.confirm_password) {
      setFormErrors((prevErrors) => ({ ...prevErrors, confirm_password: null }));
    }
  };

  const handlePhoneChange = (value) => {
    setFormData((prevData) => ({ ...prevData, contact_number: value }));
    setFormErrors((prevErrors) => ({ ...prevErrors, contact_number: null }));
  };

  const handleLogoUpload = (files) => {
    const file = files && files.length > 0 ? files[0] : null;
    const allowedTypes = ["image/png", "image/jpg", "image/jpeg"];
    if (file && !allowedTypes.includes(file.type)) {
      setFormErrors((prevErrors) => ({
        ...prevErrors,
        company_logo: "Only PNG, JPG, or JPEG files are allowed.",
      }));
    } else {
      setFormErrors((prevErrors) => ({ ...prevErrors, company_logo: null }));
    }
    setFormData((prevData) => ({ ...prevData, company_logo: files }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.company_name.trim()) {
      errors.company_name = "Company name is required.";
    } else if (formData.company_name.trim().length < 3) {
      errors.company_name = "Company name must be at least 3 characters long.";
    }
    if (!formData.team_size) {
      errors.team_size = "Team size is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Invalid email format.";
    }
    if (!formData.contact_number.trim()) {
      errors.contact_number = "Contact number is required.";
    } else if (formData.contact_number.length < 10) {
      errors.contact_number = "Contact number must be at least 10 digits long.";
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~]).{8,}$/;
    if (!formData.password) {
      errors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    } else if (!passwordRegex.test(formData.password)) {
      errors.password = "Password must include uppercase, lowercase, number, and special character.";
    }
    if (!formData.confirm_password) {
      errors.confirm_password = "Confirm password is required.";
    } else if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Passwords do not match.";
    }
    if (formData.company_logo && formData.company_logo.length > 0) {
      const file = formData.company_logo[0];
      const allowedTypes = ["image/png", "image/jpg", "image/jpeg"];
      if (!allowedTypes.includes(file.type)) {
        errors.company_logo = "Only PNG, JPG, or JPEG files are allowed.";
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      const errorMessages = Object.values(formErrors).filter(Boolean);
      if (errorMessages.length > 0) {
        toast.error("Validation Failed", errorMessages[0]);
      }
      return;
    }
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      for (const key in formData) {
        if (formData[key] !== null && key !== "confirm_password") {
          if (key === "company_logo" && formData[key].length > 0) {
            formDataToSend.append(key, formData[key][0]);
          } else if (key !== "company_logo") {
            formDataToSend.append(key, formData[key]);
          }
        }
      }
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/register/`, {
        method: "POST",
        body: formDataToSend,
      });
      const data = await response.json();
      if (response.ok && data.tokens && data.tokens.access) {
        localStorage.setItem("token", data.tokens.access);
        localStorage.removeItem("is_superuser");
        localStorage.removeItem("is_company");
        if (data.is_superuser === true) {
          localStorage.setItem("is_superuser", "true");
        } else if (data.is_company === true) {
          localStorage.setItem("is_company", "true");
        }
        
        toast.success("Registration Successful!!", "Redirecting to your workspace dashboard...");
        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        toast.error(data.error || "Registration Error", data.detail || data.message || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error", "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
            EH
          </div>
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
            Register Your Company
          </h2>
          <p className="text-neutral-400 text-xs mt-1">
            Join us and streamline your company's operations!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Company Name */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Building className="w-3.5 h-3.5 text-neutral-400" />
              <span>Company Name <span className="text-red-500">*</span></span>
            </label>
            <input
              type="text"
              name="company_name"
              value={formData.company_name}
              onChange={handleChange}
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition ${
                formErrors.company_name ? "border-red-500" : "border-neutral-200"
              }`}
              placeholder="Your Company Inc."
            />
            {formErrors.company_name && (
              <p className="text-red-500 text-xs mt-1">{formErrors.company_name}</p>
            )}
          </div>

          {/* Team Size */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Users className="w-3.5 h-3.5 text-neutral-400" />
              <span>Team Size <span className="text-red-500">*</span></span>
            </label>
            <select
              name="team_size"
              value={formData.team_size}
              onChange={handleChange}
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition cursor-pointer ${
                formErrors.team_size ? "border-red-500" : "border-neutral-200"
              }`}
            >
              <option value="">Select Team Size</option>
              <option value="0-10">0-10 employees</option>
              <option value="11-20">11-20 employees</option>
              <option value="21-30">21-30 employees</option>
              <option value="30-50">30-50 employees</option>
              <option value="50+">50+ employees</option>
            </select>
            {formErrors.team_size && (
              <p className="text-red-500 text-xs mt-1">{formErrors.team_size}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Mail className="w-3.5 h-3.5 text-neutral-400" />
              <span>Company Email Address <span className="text-red-500">*</span></span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="contact@yourcompany.com"
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition ${
                formErrors.email ? "border-red-500" : "border-neutral-200"
              }`}
            />
            {formErrors.email && (
              <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
            )}
          </div>

          {/* Phone */}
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
                border: formErrors.contact_number ? "1px solid #ef4444" : "1px solid #e5e5e5",
                borderRadius: "0.75rem",
                color: "#404040",
                fontSize: "0.875rem",
                padding: "10px 12px 10px 48px",
                height: "auto",
              }}
              buttonStyle={{
                backgroundColor: "#ffffff",
                border: formErrors.contact_number ? "1px solid #ef4444" : "1px solid #e5e5e5",
                borderRight: "1px solid #e5e5e5",
                borderRadius: "0.75rem 0 0 0.75rem",
              }}
            />
            {formErrors.contact_number && (
              <p className="text-red-500 text-xs mt-1">{formErrors.contact_number}</p>
            )}
          </div>

          {/* Password */}
          <div className="relative">
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Eye className="w-3.5 h-3.5 text-neutral-400" />
              <span>Password <span className="text-red-500">*</span></span>
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition pr-11 ${
                formErrors.password ? "border-red-500" : "border-neutral-200"
              }`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-neutral-400 hover:text-neutral-600 transition"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {formErrors.password && (
              <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Eye className="w-3.5 h-3.5 text-neutral-400" />
              <span>Confirm Password <span className="text-red-500">*</span></span>
            </label>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirm_password"
              value={formData.confirm_password}
              onChange={handleChange}
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition pr-11 ${
                formErrors.confirm_password ? "border-red-500" : "border-neutral-200"
              }`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-9 text-neutral-400 hover:text-neutral-600 transition"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {formErrors.confirm_password && (
              <p className="text-red-500 text-xs mt-1">{formErrors.confirm_password}</p>
            )}
          </div>

          {/* Company Logo */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Image className="w-3.5 h-3.5 text-neutral-400" />
              <span>Company Logo</span>
            </label>
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-1">
              <FileUpload onFilesSelected={handleLogoUpload} currentFiles={formData.company_logo} error={formErrors.company_logo} />
            </div>
            {formErrors.company_logo && (
              <p className="text-red-500 text-xs mt-1">{formErrors.company_logo}</p>
            )}
          </div>

          {/* Address Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span>Street Address</span>
              </label>
              <input
                type="text"
                name="street_address"
                value={formData.street_address}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                placeholder="123 Main St"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span>City</span>
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                placeholder="Anytown"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span>State / Province</span>
              </label>
              <input
                type="text"
                name="state_province"
                value={formData.state_province}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                placeholder="CA"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span>Zip Code</span>
              </label>
              <input
                type="text"
                name="zip_code"
                value={formData.zip_code}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                placeholder="90210"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <Globe className="w-3.5 h-3.5 text-neutral-400" />
                <span>Country</span>
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                placeholder="United States"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center text-sm disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            ) : (
              "Register Company"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 border-t border-neutral-100 pt-6 text-center text-xs text-neutral-400">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 font-bold hover:underline transition">
            Login here
          </a>
        </div>
      </div>
    </div>
  );
};

export default Register;