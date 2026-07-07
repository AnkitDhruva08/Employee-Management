import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { toast } from "../components/Toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  const handleLogin = async () => {
    // Quick validation fallback since browser-native 'required' won't block without a form
    if (!formData.email.trim() || !formData.password.trim()) {
      toast.error("Validation Error", "Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      setLoading(false);

      if (data.status === 200 && data.tokens?.access) {
        localStorage.setItem("token", data.tokens.access);
        localStorage.setItem("role_id", data.role_id);
        localStorage.removeItem("is_superuser");
        localStorage.removeItem("is_company");

        if (data.is_superuser === true) {
          localStorage.setItem("is_superuser", "true");
        } else if (data.is_company === true) {
          localStorage.setItem("is_company", "true");
        }

        toast.success("Welcome back!", "You have successfully logged in.");
        setTimeout(() => navigate("/dashboard"), 1000);
      } else {
        toast.error("Login Failed", data.error || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      console.error("Login error:", err);
      toast.error("Error", "An error occurred. Please try again later.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
            EH
          </div>
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-neutral-400 text-xs mt-1">
            Sign in to your EmployeeHub account
          </p>
        </div>

        {/* Form Container Replacement */}
        <div className="space-y-5">
          {/* Email Address */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Mail className="w-3.5 h-3.5 text-neutral-400" />
              <span>Email Address <span className="text-red-500">*</span></span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
              placeholder="you@example.com"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
              <Lock className="w-3.5 h-3.5 text-neutral-400" />
              <span>Password <span className="text-red-500">*</span></span>
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition pr-11"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-neutral-400 hover:text-neutral-600 transition"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Action Button */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center text-sm disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            ) : (
              "Sign In"
            )}
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 border-t border-neutral-100 pt-6 text-center text-xs text-neutral-400">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-blue-600 font-bold hover:underline cursor-pointer transition"
          >
            Create one →
          </span>
        </div>

      </div>
    </div>
  );
};

export default Login;