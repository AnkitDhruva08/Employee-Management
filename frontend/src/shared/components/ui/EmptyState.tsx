import React from "react";

interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Friendly empty / zero-data state. */
const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action, className = "" }) => (
  <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
    {Icon && (
      <span className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient-soft ring-1 ring-inset ring-brand-100">
        <Icon className="h-7 w-7 text-brand-600" />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-aqua-400 ring-4 ring-white" />
      </span>
    )}
    <h3 className="text-base font-semibold text-ink-900">{title}</h3>
    {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
