import React from "react";
import {
  Bookmark,
  Bug,
  CheckSquare,
  ChevronDown,
  ChevronsDown,
  ChevronsUp,
  ChevronUp,
  Equal,
  Layers,
  ListTree,
  Zap,
} from "lucide-react";
import type { IssueTypeKey, PriorityKey, StatusCategory } from "../types";

export const ISSUE_TYPES: Record<IssueTypeKey, { label: string; icon: React.ElementType; bg: string }> = {
  epic: { label: "Epic", icon: Zap, bg: "bg-violet-500" },
  story: { label: "Story", icon: Bookmark, bg: "bg-emerald-500" },
  task: { label: "Task", icon: CheckSquare, bg: "bg-brand-500" },
  bug: { label: "Bug", icon: Bug, bg: "bg-red-500" },
  subtask: { label: "Sub-task", icon: ListTree, bg: "bg-aqua-500" },
};

export const IssueTypeIcon: React.FC<{ type: IssueTypeKey; size?: "sm" | "md"; title?: boolean }> = ({
  type,
  size = "sm",
  title = true,
}) => {
  const t = ISSUE_TYPES[type] ?? { label: type, icon: Layers, bg: "bg-ink-400" };
  const Icon = t.icon;
  const box = size === "sm" ? "w-4 h-4 rounded" : "w-6 h-6 rounded-md";
  return (
    <span className={`${box} ${t.bg} inline-flex shrink-0 items-center justify-center text-white`} title={title ? t.label : undefined}>
      <Icon className={size === "sm" ? "w-2.5 h-2.5" : "w-3.5 h-3.5"} strokeWidth={3} />
    </span>
  );
};

export const PRIORITIES: Record<PriorityKey, { label: string; icon: React.ElementType; color: string; weight: number }> = {
  highest: { label: "Highest", icon: ChevronsUp, color: "text-red-600", weight: 5 },
  high: { label: "High", icon: ChevronUp, color: "text-red-500", weight: 4 },
  medium: { label: "Medium", icon: Equal, color: "text-amber-500", weight: 3 },
  low: { label: "Low", icon: ChevronDown, color: "text-brand-500", weight: 2 },
  lowest: { label: "Lowest", icon: ChevronsDown, color: "text-brand-400", weight: 1 },
};

export const PriorityIcon: React.FC<{ priority: PriorityKey; withLabel?: boolean }> = ({ priority, withLabel }) => {
  const p = PRIORITIES[priority] ?? PRIORITIES.medium;
  const Icon = p.icon;
  return (
    <span className="inline-flex items-center gap-1.5" title={`Priority: ${p.label}`}>
      <Icon className={`w-4 h-4 ${p.color}`} strokeWidth={2.5} />
      {withLabel && <span className="text-sm text-ink-700">{p.label}</span>}
    </span>
  );
};

const LOZENGE: Record<StatusCategory, string> = {
  todo: "bg-ink-100 text-ink-700",
  in_progress: "bg-brand-100 text-brand-800",
  done: "bg-emerald-100 text-emerald-800",
};

export const StatusLozenge: React.FC<{ name: string; category: StatusCategory; className?: string }> = ({
  name,
  category,
  className = "",
}) => (
  <span
    className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${LOZENGE[category]} ${className}`}
  >
    {name}
  </span>
);

const AVATAR_COLORS = ["bg-brand-600", "bg-aqua-600", "bg-brand-800", "bg-violet-600", "bg-aqua-700", "bg-ink-700"];

export const initials = (name?: string | null) =>
  (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export const Avatar: React.FC<{ name?: string | null; src?: string | null; size?: number; className?: string }> = ({
  name,
  src,
  size = 24,
  className = "",
}) => {
  const style = { width: size, height: size, fontSize: Math.max(9, size * 0.38) };
  if (!name) {
    return (
      <span
        style={style}
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-ink-300 bg-white text-ink-400 ${className}`}
        title="Unassigned"
      >
        ?
      </span>
    );
  }
  if (src) {
    return <img src={src} alt={name} title={name} style={style} className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  const color = AVATAR_COLORS[name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  return (
    <span
      style={style}
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${color} ${className}`}
    >
      {initials(name)}
    </span>
  );
};

export const LABEL_COLORS: Record<string, string> = {
  blue: "bg-brand-50 text-brand-700 ring-brand-600/20",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  purple: "bg-violet-50 text-violet-700 ring-violet-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  slate: "bg-ink-100 text-ink-700 ring-ink-500/20",
};

export const LabelChip: React.FC<{ name: string; color?: string }> = ({ name, color = "blue" }) => (
  <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${LABEL_COLORS[color] ?? LABEL_COLORS.slate}`}>
    {name}
  </span>
);

export const formatMinutes = (m?: number | null) => {
  if (!m) return "0m";
  const d = Math.floor(m / 480);
  const h = Math.floor((m % 480) / 60);
  const min = m % 60;
  return [d && `${d}d`, h && `${h}h`, min && `${min}m`].filter(Boolean).join(" ");
};

export const parseDuration = (text: string): number => {
  // "1d 2h 30m" | "90m" | "1.5h"
  let total = 0;
  const re = /(\d+(?:\.\d+)?)\s*([dhm])/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const n = parseFloat(m[1]);
    total += m[2].toLowerCase() === "d" ? n * 480 : m[2].toLowerCase() === "h" ? n * 60 : n;
  }
  if (!total && /^\d+$/.test(text.trim())) total = parseInt(text, 10);
  return Math.round(total);
};

export const timeAgo = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
};
