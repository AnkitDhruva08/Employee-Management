import React, { useState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

// Global helper method to trigger toast from any component cleanly
export const toast = {
  success: (title, message) => {
    const event = new CustomEvent("SHOW_TOAST", {
      detail: { title, message, type: "success" },
    });
    window.dispatchEvent(event);
  },
  error: (title, message) => {
    const event = new CustomEvent("SHOW_TOAST", {
      detail: { title, message, type: "error" },
    });
    window.dispatchEvent(event);
  },
};

const ToastContainer = () => {
  const [state, setState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const timerRef = useRef(null);

  const closeToast = () => {
    setState((prev) => ({ ...prev, show: false }));
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  useEffect(() => {
    const handleToastEvent = (e) => {
      // Clear existing active timers if a new toast is fired
      if (timerRef.current) clearTimeout(timerRef.current);

      const { title, message, type } = e.detail;
      setState({ show: true, title, message, type });

      // Automatically hide the notification alert box after 4 seconds
      timerRef.current = setTimeout(() => {
        setState((prev) => ({ ...prev, show: false }));
      }, 4000);
    };

    window.addEventListener("SHOW_TOAST", handleToastEvent);
    return () => {
      window.removeEventListener("SHOW_TOAST", handleToastEvent);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transform transition-all duration-300 ease-out max-w-sm w-80 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.15)] rounded-lg p-5 font-sans border border-neutral-200/60 text-left flex gap-3 items-start group
        ${state.show ? "translate-y-0 opacity-100 scale-100" : "translate-y-4 opacity-0 scale-95 pointer-events-none"}
      `}
    >
      {/* Dynamic Status Icon Indicator */}
      {state.type === "success" ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
      ) : (
        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
      )}

      {/* Content Area */}
      <div className="flex flex-col gap-0.5 flex-1 pr-4">
        <h4 className="text-neutral-900 font-bold text-sm leading-none tracking-tight">
          {state.title}
        </h4>
        <p className="text-neutral-500 text-xs font-normal leading-relaxed mt-1.5">
          {state.message}
        </p>
      </div>

      {/* Close/Cut Action Button */}
      <button
        onClick={closeToast}
        className="absolute top-4 right-4 p-1 rounded-md text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-all duration-200"
        aria-label="Close notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default ToastContainer;