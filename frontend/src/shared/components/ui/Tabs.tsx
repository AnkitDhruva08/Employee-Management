import React from "react";

export interface TabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ElementType;
  count?: number;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** "underline" for page sections, "segmented" for compact view switches */
  variant?: "underline" | "segmented";
  className?: string;
}

function Tabs<T extends string>({ items, value, onChange, variant = "underline", className = "" }: TabsProps<T>) {
  if (variant === "segmented") {
    return (
      <div className={`segmented ${className}`}>
        {items.map((t) => (
          <button key={t.id} onClick={() => onChange(t.id)} className={`segment inline-flex items-center gap-1.5 ${value === t.id ? "segment-active" : ""}`}>
            {t.icon && <t.icon className="h-3.5 w-3.5" />} {t.label}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className={`flex gap-1 overflow-x-auto border-b border-ink-200 ${className}`}>
      {items.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)} className={`tab ${value === t.id ? "tab-active" : ""}`}>
          {t.icon && <t.icon className="h-4 w-4" />}
          {t.label}
          {t.count != null && <span className="rounded-full bg-ink-100 px-1.5 text-[11px] font-semibold text-ink-600">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
