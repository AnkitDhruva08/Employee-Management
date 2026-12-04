import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Download } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import { useProject, useSelectedIssue } from "../ProjectContext";
import type { IssueBrief, IssueFilters } from "../types";
import FilterBar from "../components/FilterBar";
import { Avatar, IssueTypeIcon, LabelChip, PriorityIcon, StatusLozenge, timeAgo } from "../components/icons";

const COLUMNS: { key: string; label: string; sort?: string; className?: string }[] = [
  { key: "type", label: "Type", className: "w-12" },
  { key: "key", label: "Key", sort: "key", className: "w-24" },
  { key: "summary", label: "Summary", sort: "summary" },
  { key: "status", label: "Status", sort: "status__position", className: "w-36" },
  { key: "assignee", label: "Assignee", className: "w-44" },
  { key: "priority", label: "Priority", sort: "priority", className: "w-28" },
  { key: "points", label: "Pts", className: "w-14 text-center" },
  { key: "due", label: "Due", sort: "due_date", className: "w-28" },
  { key: "updated", label: "Updated", sort: "updated_at", className: "w-28" },
];

const toCsv = (rows: IssueBrief[]) => {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Key", "Type", "Summary", "Status", "Assignee", "Priority", "Story points", "Due date", "Labels", "Updated"];
  const lines = rows.map((r) =>
    [r.key, r.issue_type, r.summary, r.status.name, r.assignee?.name, r.priority, r.story_points, r.due_date, r.labels.map((l) => l.name).join(" "), r.updated_at]
      .map(esc)
      .join(","),
  );
  return [header.map(esc).join(","), ...lines].join("\n");
};

const ListPage: React.FC = () => {
  const { project, meta, version } = useProject();
  const { open } = useSelectedIssue();
  const [rows, setRows] = useState<IssueBrief[] | null>(null);
  const [count, setCount] = useState(0);
  const [filters, setFilters] = useState<IssueFilters>({});
  const [ordering, setOrdering] = useState("-updated_at");
  const [category, setCategory] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await workApi.issues(project.id, { ...filters, ordering, category: category || undefined });
      setRows(r.results);
      setCount(r.count);
    } catch (e) {
      toast.error("Could not load issues", (e as Error).message);
    }
  }, [project.id, filters, ordering, category]);

  useEffect(() => {
    load();
  }, [load, version]);

  const sortBy = (field?: string) => {
    if (!field) return;
    setOrdering((o) => (o === field ? `-${field}` : o === `-${field}` ? field : field === "updated_at" ? `-${field}` : field));
  };

  const exportCsv = () => {
    if (!rows) return;
    const blob = new Blob([toCsv(rows)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${project.key}-issues.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <FilterBar
        meta={meta}
        value={filters}
        onChange={setFilters}
        right={
          <>
            <select className="form-input w-auto py-1.5 text-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All statuses</option>
              <option value="todo,in_progress">Open</option>
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
            <button className="btn-secondary py-1.5 text-xs" onClick={exportCsv} disabled={!rows?.length}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </>
        }
      />

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[960px] text-sm">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50/80 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              {COLUMNS.map((c) => {
                const active = ordering.replace("-", "") === c.sort;
                return (
                  <th key={c.key} className={`px-3 py-2.5 ${c.className ?? ""}`}>
                    {c.sort ? (
                      <button onClick={() => sortBy(c.sort)} className={`inline-flex items-center gap-1 uppercase hover:text-ink-800 ${active ? "text-brand-700" : ""}`}>
                        {c.label}
                        {active ? ordering.startsWith("-") ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {!rows &&
              [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}>
                  <td colSpan={COLUMNS.length} className="px-3 py-2"><div className="h-6 animate-pulse rounded bg-ink-100" /></td>
                </tr>
              ))}
            {rows?.map((r) => (
              <tr key={r.id} onClick={() => open(r.key)} className="cursor-pointer border-b border-ink-100 last:border-0 hover:bg-brand-50/40">
                <td className="px-3 py-2"><IssueTypeIcon type={r.issue_type} title /></td>
                <td className={`px-3 py-2 text-xs font-semibold ${r.status.category === "done" ? "text-ink-400 line-through" : "text-brand-700"}`}>{r.key}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-ink-800">{r.summary}</span>
                    {r.labels.slice(0, 2).map((l) => <LabelChip key={l.id} name={l.name} color={l.color} />)}
                  </div>
                </td>
                <td className="px-3 py-2"><StatusLozenge name={r.status.name} category={r.status.category} /></td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2">
                    <Avatar name={r.assignee?.name} src={r.assignee?.avatar} size={22} />
                    <span className="truncate text-ink-700">{r.assignee?.name ?? <span className="text-ink-400">Unassigned</span>}</span>
                  </span>
                </td>
                <td className="px-3 py-2"><PriorityIcon priority={r.priority} withLabel /></td>
                <td className="px-3 py-2 text-center text-xs font-semibold text-ink-600">{r.story_points != null ? Number(r.story_points) : "–"}</td>
                <td className="px-3 py-2 text-xs text-ink-600">{r.due_date ? new Date(r.due_date).toLocaleDateString() : "–"}</td>
                <td className="px-3 py-2 text-xs text-ink-500">{timeAgo(r.updated_at)}</td>
              </tr>
            ))}
            {rows?.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-16 text-center text-sm text-ink-400">No issues match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {rows && <p className="mt-3 text-xs text-ink-500">Showing {rows.length} of {count} issues</p>}
    </div>
  );
};

export default ListPage;
