import { useState } from "react";
import { Mail, ArrowLeft } from "lucide-react";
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Forgot Password?
          </h2>
          <p className="text-gray-600">
            Enter your email address and we'll send you a reset link.
          </p>
        </div>

        {!sent ? (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.email ? "border-red-500" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <button
              onClick={handleSendResetLink}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition duration-200 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Sending Reset Link...
                </div>
              ) : (
                "Send Reset Link"
              )}
            </button>

            <button
              onClick={() => navigate("/login")}
              className="flex items-center text-gray-600 hover:text-gray-800 text-sm font-medium mt-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
            </button>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-green-700 font-medium mb-4">
              Reset link sent! Check your email.
            </p>
            <button
              onClick={() => {
                setSent(false);
                setEmail("");
                setErrors({});
              }}
              className="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition duration-200"
            >
              Send Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgetPassword;
