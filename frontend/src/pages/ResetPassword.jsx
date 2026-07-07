import React, { useState } from "react";
import { Lock, Eye, EyeOff, KeyRound, AlertCircle } from "lucide-react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState({
    current: false,
    password: false,
    confirm: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validatePassword = (pwd) => pwd.length >= 8;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};

    // Validation
    if (!currentPassword)
      newErrors.currentPassword = "Current password is required";
    if (!password) newErrors.password = "New password is required";
    else if (!validatePassword(password))
      newErrors.password = "Password must be at least 8 characters";
    if (!confirmPassword)
      newErrors.confirmPassword = "Confirm your new password";
    else if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (currentPassword && password && currentPassword === password)
      newErrors.password =
        "New password must be different from current password";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8000/api/change-password/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`, // Logged-in user token
          },
          body: JSON.stringify({ currentPassword, password, confirmPassword }),
        }
      );

      const data = await response.json();
      setLoading(false);

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Password Updated!",
          text: data.message || "Your password has been updated successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
        navigate("/dashboard");

        // Reset form
        setCurrentPassword("");
        setPassword("");
        setConfirmPassword("");
        setErrors({});
      } else {
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: data.error || "Could not update password. Please try again.",
        });
      }
    } catch (err) {
      setLoading(false);
      console.error("Change Password error:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred. Please try again later.",
      });
    }
  };

  // UI System Alignment Utilities
  const inputBase =
    "w-full pl-10 pr-12 py-3 bg-neutral-800 border rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-sm";
  const inputNormal = `${inputBase} border-neutral-700 hover:border-neutral-600`;
  const inputError = `${inputBase} border-red-500`;

  const labelClass = "flex items-center gap-2 text-sm font-semibold text-neutral-400 mb-2";

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4 relative overflow-hidden">
      {/* Background glow matching layout parameters */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500 opacity-5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl p-10 w-full">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-blue-400 rounded-xl flex items-center justify-center text-neutral-900 font-black text-xl mx-auto mb-4 shadow-lg shadow-blue-400/10">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight">
              {success ? "Password Updated!" : "Reset Your "}
              {!success && <span className="text-blue-400">Password</span>}
            </h2>
            <p className="text-neutral-500 text-sm mt-2">
              {success
                ? "Your password has been updated successfully."
                : "Enter your current credentials and select a new secure password."}
            </p>
            <div className="w-16 h-1 bg-blue-400 mx-auto mt-4 rounded-full" />
          </div>

          {!success ? (
            <div className="space-y-5">
              {/* Current Password */}
              <div>
                <label className={labelClass}>
                  <Lock className="w-4 h-4 text-neutral-500" />
                  <span>Current Password <span className="text-blue-400">*</span></span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type={show.current ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className={errors.currentPassword ? inputError : inputNormal}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => ({ ...s, current: !s.current }))}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-blue-400 transition"
                  >
                    {show.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.currentPassword}</span>
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className={labelClass}>
                  <Lock className="w-4 h-4 text-neutral-500" />
                  <span>New Password <span className="text-blue-400">*</span></span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type={show.password ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className={errors.password ? inputError : inputNormal}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => ({ ...s, password: !s.password }))}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-blue-400 transition"
                  >
                    {show.password ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className={labelClass}>
                  <Lock className="w-4 h-4 text-neutral-500" />
                  <span>Confirm New Password <span className="text-blue-400">*</span></span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type={show.confirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className={errors.confirmPassword ? inputError : inputNormal}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-blue-400 transition"
                  >
                    {show.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.confirmPassword}</span>
                  </p>
                )}
              </div>

              {/* Action Trigger Component Button */}
              <button
                onClick={handleChangePassword}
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
                    Updating Password...
                  </>
                ) : (
                  "Update Password"
                )}
              </button>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-emerald-400 font-medium mb-6 text-sm">
                ✓ Your password has been updated successfully!
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="w-full bg-blue-400 text-neutral-900 font-black py-3 rounded-xl hover:bg-blue-300 transition shadow-lg shadow-blue-400/20 text-sm tracking-wide"
              >
                Continue
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;