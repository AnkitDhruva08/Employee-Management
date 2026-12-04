import React from "react";

export type Tone = "brand" | "aqua" | "green" | "amber" | "red" | "violet" | "ink";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  aqua: "bg-aqua-50 text-aqua-600 ring-aqua-100",
  green: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  red: "bg-red-50 text-red-600 ring-red-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  ink: "bg-ink-100 text-ink-600 ring-ink-200",
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ElementType;
  tone?: Tone;
  /** small line under the value, e.g. "+3 this week" */
  hint?: React.ReactNode;
  onClick?: () => void;
}

/** KPI tile used on every dashboard-like page. */
const StatCard: React.FC<StatCardProps> = ({ label, value, icon: Icon, tone = "brand", hint, onClick }) => (
  <div
    onClick={onClick}
    className={`${onClick ? "card-hover cursor-pointer" : "card"} group relative flex items-start justify-between gap-4 overflow-hidden p-5`}
  >
    <div className="min-w-0">
      <p className="text-xs font-semibold text-ink-500">{label}</p>
      <p className="mt-2 text-[1.75rem] font-bold leading-none tracking-tight text-ink-900">{value}</p>
      {hint && <p className="mt-2 text-xs text-ink-500">{hint}</p>}
    </div>
    {Icon && (
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${TONES[tone]}`}>
        <Icon className="h-5 w-5" />
      </span>
    )}
  </div>
);

export default StatCard;
