import React, { useState } from "react";
import { ArrowLeft, Lock, Eye, EyeOff, KeyRound, AlertCircle } from "lucide-react";
import Swal from "sweetalert2";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "@/shared/layouts/AuthLayout";

import { BACKEND_URL } from "@/config";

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
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [success, setSuccess] = useState(false);

  const validatePassword = (pwd) => pwd.length >= 8;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, any> = {};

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
        `${BACKEND_URL}/api/change-password/`,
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

  const fields = [
    { key: "current", label: "Current password", value: currentPassword, set: setCurrentPassword, error: errors.currentPassword, auto: "current-password" },
    { key: "password", label: "New password", value: password, set: setPassword, error: errors.password, auto: "new-password" },
    { key: "confirm", label: "Confirm new password", value: confirmPassword, set: setConfirmPassword, error: errors.confirmPassword, auto: "new-password" },
  ];

  return (
    <AuthLayout
      title={success ? "Password updated" : "Change your password"}
      subtitle={success ? "Your password has been updated successfully." : "Use at least 8 characters. Your new password must differ from the current one."}
      footer={
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>
      }
    >
      {!success ? (
        <form onSubmit={handleChangePassword} className="space-y-5">
          {fields.map((f) => (
            <div key={f.key}>
              <label htmlFor={f.key} className="form-label">{f.label}</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id={f.key}
                  type={show[f.key] ? "text" : "password"}
                  autoComplete={f.auto}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder="••••••••"
                  className={`form-input pl-10 pr-11 ${f.error ? "border-red-400" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => ({ ...s, [f.key]: !s[f.key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  aria-label="Toggle password visibility"
                >
                  {show[f.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {f.error && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{f.error}</span>
                </p>
              )}
            </div>
          ))}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Updating…
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" /> Update password
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="text-center py-2">
          <p className="text-emerald-600 font-medium mb-6 text-sm">✓ Your password has been updated successfully!</p>
          <button onClick={() => setSuccess(false)} className="btn-primary w-full">Continue</button>
        </div>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
