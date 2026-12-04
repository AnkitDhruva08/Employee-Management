import React, { useState } from "react";
import { Mail, ArrowLeft, KeyRound, AlertCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "@/shared/layouts/AuthLayout";
import Swal from "sweetalert2";

import { BACKEND_URL } from "@/config";

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [sent, setSent] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSendResetLink = async (e) => {
    e.preventDefault();
    setErrors({});

    // Basic validation
    if (!email) return setErrors({ email: "Email is required" });
    if (!validateEmail(email))
      return setErrors({ email: "Please enter a valid email" });

    setLoading(true); // Optional: show loading spinner

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/forgot-password/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();
      setLoading(false);

      if (response.ok) {
        // Success notification
        await Swal.fire({
          icon: "success",
          title: "Reset Link Sent!",
          text: data.message || "Please check your email for the reset link.",
          timer: 2000,
          showConfirmButton: false,
        });
        navigate("/login");
      } else {
        // Error from backend
        Swal.fire({
          icon: "error",
          title: "Request Failed",
          text: data.error || "Could not send reset link. Please try again.",
        });
      }
    } catch (err) {
      setLoading(false);
      console.error("Forgot Password error:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred. Please try again later.",
      });
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the e-mail you sign in with and we'll send you a temporary password."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </Link>
      }
    >
      {!sent ? (
        <form onSubmit={handleSendResetLink} className="space-y-5">
          <div>
            <label htmlFor="email" className="form-label">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={`form-input pl-10 ${errors.email ? "border-red-400" : ""}`}
              />
            </div>
            {errors.email && (
              <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" /> Send reset link
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="text-center py-2">
          <p className="text-emerald-600 font-medium mb-6 text-sm">✓ Reset link sent! Please check your inbox.</p>
          <button
            onClick={() => {
              setSent(false);
              setEmail("");
              setErrors({});
            }}
            className="btn-secondary w-full"
          >
            Send again
          </button>
        </div>
      )}
    </AuthLayout>
  );
};

export default ForgetPassword;
