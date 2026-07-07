import React, { useState } from "react";
import { Mail, ArrowLeft, KeyRound, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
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
        "http://localhost:8000/api/forgot-password/",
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

  // Consistent UI Layout Utility Classes
  const inputBase =
    "w-full pl-10 pr-4 py-3 bg-neutral-800 border rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-sm";
  const inputNormal = `${inputBase} border-neutral-700 hover:border-neutral-600`;
  const inputError = `${inputBase} border-red-500`;

  const labelClass = "flex items-center gap-2 text-sm font-semibold text-neutral-400 mb-2";

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4 relative overflow-hidden">
      {/* Background glow matrix constraint layout */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500 opacity-5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl p-10 w-full">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-blue-400 rounded-xl flex items-center justify-center text-neutral-900 font-black text-xl mx-auto mb-4 shadow-lg shadow-blue-400/10">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight">
              Forgot <span className="text-blue-400">Password?</span>
            </h2>
            <p className="text-neutral-500 text-sm mt-2">
              Enter your email address and we'll send you a reset link.
            </p>
            <div className="w-16 h-1 bg-blue-400 mx-auto mt-4 rounded-full" />
          </div>

          {!sent ? (
            <>
              <div className="mb-6">
                <label className={labelClass}>
                  <Mail className="w-4 h-4 text-neutral-500" />
                  <span>Email Address <span className="text-blue-400">*</span></span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={errors.email ? inputError : inputNormal}
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <button
                onClick={handleSendResetLink}
                disabled={loading}
                className="w-full bg-blue-400 text-neutral-900 font-black py-3 px-4 rounded-xl hover:bg-blue-300 transition shadow-lg shadow-blue-400/20 flex items-center justify-center text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-neutral-900"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Sending Reset Link...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>

              <button
                onClick={() => navigate("/login")}
                className="flex items-center text-blue-400 hover:text-blue-300 text-sm font-semibold mt-5 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
              </button>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-emerald-400 font-medium mb-6 text-sm">
                ✓ Reset link sent! Check your email configuration setup.
              </p>
              <button
                onClick={() => {
                  setSent(false);
                  setEmail("");
                  setErrors({});
                }}
                className="w-full bg-blue-400 text-neutral-900 font-black py-3 rounded-xl hover:bg-blue-300 transition shadow-lg shadow-blue-400/20 text-sm tracking-wide"
              >
                Send Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgetPassword;