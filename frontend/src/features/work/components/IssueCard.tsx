import React from "react";
import { CalendarClock, ListTree } from "lucide-react";
import type { IssueBrief } from "../types";
import { Avatar, IssueTypeIcon, LabelChip, PriorityIcon } from "./icons";

const isOverdue = (i: IssueBrief) => !!i.due_date && i.status.category !== "done" && new Date(i.due_date) < new Date(new Date().toDateString());

/** Board card. */
export const IssueCard: React.FC<{ issue: IssueBrief; onOpen: (key: string) => void; dragging?: boolean }> = ({ issue, onOpen, dragging }) => (
  <div
    onClick={() => onOpen(issue.key)}
    className={`group cursor-pointer rounded-xl border bg-white p-3 text-left shadow-sm transition
      ${dragging ? "rotate-1 border-brand-300 shadow-xl ring-2 ring-brand-500/20" : "border-ink-200 hover:border-brand-200 hover:shadow-md"}`}
  >
    {issue.parent && issue.parent.issue_type === "epic" && (
      <span className="mb-2 inline-block max-w-full truncate rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-700">
        {issue.parent.summary}
      </span>
    )}
    <p className={`text-sm leading-snug text-ink-800 ${issue.status.category === "done" ? "text-ink-500" : ""}`}>{issue.summary}</p>
    {issue.labels.length > 0 && (
      <div className="mt-2 flex flex-wrap gap-1">{issue.labels.map((l) => <LabelChip key={l.id} name={l.name} color={l.color} />)}</div>
    )}
    <div className="mt-3 flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <IssueTypeIcon type={issue.issue_type} />
        <span className={`text-xs font-semibold ${issue.status.category === "done" ? "text-ink-400 line-through" : "text-ink-500"}`}>{issue.key}</span>
        {issue.subtask_count > 0 && (
          <span className="inline-flex items-center gap-0.5 text-[11px] text-ink-500" title="Sub-tasks done">
            <ListTree className="h-3 w-3" /> {issue.subtask_done}/{issue.subtask_count}
          </span>
        )}
        {issue.due_date && (
          <span className={`inline-flex items-center gap-0.5 text-[11px] ${isOverdue(issue) ? "font-semibold text-red-600" : "text-ink-500"}`}>
            <CalendarClock className="h-3 w-3" />
            {new Date(issue.due_date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {issue.story_points != null && (
          <span className="rounded-full bg-ink-100 px-1.5 text-[11px] font-semibold text-ink-600" title="Story points">
            {Number(issue.story_points)}
          </span>
        )}
        <PriorityIcon priority={issue.priority} />
        <Avatar name={issue.assignee?.name} src={issue.assignee?.avatar} size={24} />
      </div>
    </div>
  </div>
);

/** Backlog / list row. */
export const IssueRow: React.FC<{ issue: IssueBrief; onOpen: (key: string) => void; dragging?: boolean; showSprint?: string }> = ({
  issue,
  onOpen,
  dragging,
}) => (
  <div
    onClick={() => onOpen(issue.key)}
    className={`flex cursor-pointer items-center gap-3 border-b border-ink-100 bg-white px-3 py-2 text-sm last:border-0 hover:bg-brand-50/40
      ${dragging ? "rounded-lg border border-brand-300 shadow-lg" : ""}`}
  >
    <IssueTypeIcon type={issue.issue_type} />
    <span className={`w-20 shrink-0 text-xs font-semibold ${issue.status.category === "done" ? "text-ink-400 line-through" : "text-ink-500"}`}>{issue.key}</span>
    <span className="min-w-0 flex-1 truncate text-ink-800">{issue.summary}</span>
    {issue.parent?.issue_type === "epic" && (
      <span className="hidden max-w-[160px] truncate rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-700 md:inline">
        {issue.parent.summary}
      </span>
    )}
    <span
      className={`hidden rounded px-1.5 py-0.5 text-[10px] font-bold uppercase sm:inline ${
        issue.status.category === "done" ? "bg-emerald-100 text-emerald-800" : issue.status.category === "in_progress" ? "bg-brand-100 text-brand-800" : "bg-ink-100 text-ink-600"
      }`}
    >
      {issue.status.name}
    </span>
    <span className="w-6 text-center text-xs font-semibold text-ink-500">{issue.story_points != null ? Number(issue.story_points) : "–"}</span>
    <PriorityIcon priority={issue.priority} />
    <Avatar name={issue.assignee?.name} src={issue.assignee?.avatar} size={24} />
  </div>
);
