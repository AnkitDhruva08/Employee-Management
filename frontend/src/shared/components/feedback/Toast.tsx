import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

interface ToastState {
  show: boolean;
  title: string;
  message?: string;
  type: ToastType;
}

const emit = (type: ToastType) => (title: string, message?: string) =>
  window.dispatchEvent(new CustomEvent<Omit<ToastState, "show">>("SHOW_TOAST", { detail: { title, message, type } }));

/** Fire a toast from anywhere: toast.success("Saved", "Employee updated") */
export const toast = {
  success: emit("success"),
  error: emit("error"),
  warning: emit("warning"),
  info: emit("info"),
};

const STYLES: Record<ToastType, { icon: React.ElementType; color: string; bar: string }> = {
  success: { icon: CheckCircle2, color: "text-emerald-500", bar: "bg-emerald-500" },
  error: { icon: AlertCircle, color: "text-red-500", bar: "bg-red-500" },
  warning: { icon: AlertTriangle, color: "text-amber-500", bar: "bg-amber-500" },
  info: { icon: Info, color: "text-blue-500", bar: "bg-blue-500" },
};

const ToastContainer: React.FC = () => {
  const [state, setState] = useState<ToastState>({ show: false, title: "", message: "", type: "success" });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeToast = () => {
    setState((prev) => ({ ...prev, show: false }));
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  useEffect(() => {
    const handle = (e: Event) => {
      const { title, message, type } = (e as CustomEvent<Omit<ToastState, "show">>).detail;
      if (timerRef.current) clearTimeout(timerRef.current);
      setState({ show: true, title, message, type });
      timerRef.current = setTimeout(() => setState((prev) => ({ ...prev, show: false })), 4000);
    };
    window.addEventListener("SHOW_TOAST", handle);
    return () => {
      window.removeEventListener("SHOW_TOAST", handle);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { icon: Icon, color, bar } = STYLES[state.type] ?? STYLES.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[60] w-80 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 pr-10 shadow-card-hover
        flex items-start gap-3 transition-all duration-300 ease-out
        ${state.show ? "translate-y-0 opacity-100 scale-100" : "pointer-events-none translate-y-4 opacity-0 scale-95"}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} />
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} />
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-slate-900">{state.title}</h4>
        {state.message && <p className="mt-1 text-xs leading-relaxed text-slate-500">{state.message}</p>}
      </div>
      <button
        onClick={closeToast}
        className="absolute right-3 top-3 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        aria-label="Close notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default ToastContainer;
