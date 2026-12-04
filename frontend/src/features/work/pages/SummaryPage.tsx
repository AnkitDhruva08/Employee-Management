import React, { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AlertTriangle, CalendarClock, CheckCircle2, FilePlus2, PencilLine } from "lucide-react";
import { StatCard } from "@/shared/components/ui";
import { workApi } from "../api";
import { useProject, useSelectedIssue } from "../ProjectContext";
import type { ProjectSummary } from "../types";
import { Avatar, ISSUE_TYPES, IssueTypeIcon, PRIORITIES, PriorityIcon, timeAgo } from "../components/icons";

const CATEGORY_COLOR = { todo: "#94a3b8", in_progress: "#cc4309", done: "#10b981" } as const;

const Bar: React.FC<{ value: number; total: number; color?: string }> = ({ value, total, color = "bg-brand-600" }) => (
  <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100">
    <div className={`h-full rounded-full ${color}`} style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
  </div>
);

const SummaryPage: React.FC = () => {
  const { project, version } = useProject();
  const { open } = useSelectedIssue();
  const [data, setData] = useState<ProjectSummary | null>(null);

  useEffect(() => {
    workApi.summary(project.id).then(setData).catch(() => undefined);
  }, [project.id, version]);

  if (!data) return <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-ink-100" />)}</div>;

  const t = data.totals;
  const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CheckCircle2} label="Completed in the last 7 days" value={data.recent.completed} tone="green" />
        <StatCard icon={PencilLine} label="Updated in the last 7 days" value={data.recent.updated} tone="brand" />
        <StatCard icon={FilePlus2} label="Created in the last 7 days" value={data.recent.created} tone="violet" />
        <StatCard icon={CalendarClock} label="Due in the next 7 days" value={data.recent.due_soon} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-semibold text-ink-900">Status overview</h3>
          <p className="text-xs text-ink-500">Snapshot of all {t.total} work items</p>
          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-48 w-48 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={data.by_status} dataKey="count" nameKey="status__name" innerRadius={62} outerRadius={90} paddingAngle={2} stroke="none">
                    {data.by_status.map((s, i) => (
                      <Cell key={i} fill={CATEGORY_COLOR[s.status__category]} fillOpacity={1 - (i % 2) * 0.25} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-ink-900">{pct}%</span>
                <span className="text-xs text-ink-500">done</span>
              </div>
            </div>
            <ul className="w-full space-y-2 text-sm">
              {data.by_status.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm" style={{ background: CATEGORY_COLOR[s.status__category], opacity: 1 - (i % 2) * 0.25 }} />
                  <span className="flex-1 text-ink-700">{s.status__name}</span>
                  <span className="font-semibold text-ink-900">{s.count}</span>
                </li>
              ))}
              {t.overdue > 0 && (
                <li className="flex items-center gap-2 pt-2 text-red-600">
                  <AlertTriangle className="h-4 w-4" /> <span className="flex-1">Overdue</span> <b>{t.overdue}</b>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink-900">Priority breakdown</h3>
          <p className="text-xs text-ink-500">How work is prioritised</p>
          <ul className="mt-5 space-y-3">
            {(Object.keys(PRIORITIES) as (keyof typeof PRIORITIES)[]).map((p) => {
              const n = data.by_priority.find((x) => x.priority === p)?.count ?? 0;
              return (
                <li key={p} className="flex items-center gap-3 text-sm">
                  <span className="w-24"><PriorityIcon priority={p} withLabel /></span>
                  <Bar value={n} total={t.total} color={p === "highest" || p === "high" ? "bg-red-500" : p === "medium" ? "bg-amber-500" : "bg-brand-500"} />
                  <span className="w-8 text-right font-semibold text-ink-700">{n}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink-900">Types of work</h3>
          <ul className="mt-5 space-y-3">
            {data.by_type.map((x) => (
              <li key={x.issue_type} className="flex items-center gap-3 text-sm">
                <span className="flex w-24 items-center gap-2"><IssueTypeIcon type={x.issue_type} /> {ISSUE_TYPES[x.issue_type]?.label}</span>
                <Bar value={x.count} total={t.total} />
                <span className="w-12 text-right text-xs font-semibold text-ink-600">{t.total ? Math.round((x.count / t.total) * 100) : 0}%</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink-900">Team workload</h3>
          <ul className="mt-5 space-y-3">
            {data.by_assignee.map((x) => (
              <li key={x.assignee ?? "none"} className="flex items-center gap-3 text-sm">
                <span className="flex w-40 items-center gap-2 truncate">
                  <Avatar name={x.assignee ? x.name : null} size={24} /> <span className="truncate">{x.name}</span>
                </span>
                <Bar value={x.count} total={t.total} color="bg-brand-500" />
                <span className="w-8 text-right font-semibold text-ink-700">{x.count}</span>
              </li>
            ))}
          </ul>
        </div>

        {data.epics.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-ink-900">Epic progress</h3>
            <ul className="mt-5 space-y-4">
              {data.epics.map((e) => (
                <li key={e.id}>
                  <button onClick={() => open(e.key)} className="flex w-full items-center gap-2 text-left text-sm hover:text-brand-700">
                    <IssueTypeIcon type="epic" /> <span className="flex-1 truncate font-medium">{e.summary}</span>
                    <span className="text-xs text-ink-500">{e.done}/{e.total}</span>
                  </button>
                  <div className="mt-2 flex"><Bar value={e.done} total={e.total} color="bg-violet-500" /></div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card p-6">
          <h3 className="font-semibold text-ink-900">Recent activity</h3>
          <ol className="mt-4 space-y-3">
            {data.activity.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <Avatar name={a.actor?.name} size={28} />
                <p className="text-ink-600">
                  <b className="font-semibold text-ink-900">{a.actor?.name ?? "System"}</b>{" "}
                  {a.field === "Created" ? "created" : <>changed <b className="font-medium">{a.field}</b>{a.new_value && a.field !== "Description" && <> to <span className="font-medium text-brand-700">{a.new_value}</span></>}</>}
                  {a.issue_key && <> on <button onClick={() => open(a.issue_key!)} className="font-semibold text-brand-700 hover:underline">{a.issue_key}</button></>}
                  <span className="ml-2 text-xs text-ink-400">{timeAgo(a.created_at)}</span>
                </p>
              </li>
            ))}
            {data.activity.length === 0 && <p className="text-sm text-ink-400">No activity yet.</p>}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default SummaryPage;
