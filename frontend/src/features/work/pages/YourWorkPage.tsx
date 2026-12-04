import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, Eye, Flame, History, ListChecks, Sparkles } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { workApi } from "../api";
import type { IssueBrief, MyWork } from "../types";
import { Avatar, IssueTypeIcon, PriorityIcon, StatusLozenge, timeAgo } from "../components/icons";
import { ProjectAvatar } from "../components/ProjectLayout";

type Tab = "assigned" | "recent" | "watching";

const YourWorkPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<MyWork | null>(null);
  const [tab, setTab] = useState<Tab>("assigned");

  useEffect(() => {
    workApi.myWork().then(setData).catch(() => undefined);
  }, []);

  const openIssue = (i: IssueBrief) => navigate(`/work/projects/${i.project}/board?selectedIssue=${i.key}`);
  const projectKey = (id: number) => data?.projects.find((p) => p.id === id)?.key;

  const stats = data?.stats;
  const tabs: { id: Tab; label: string; icon: React.ElementType; items?: IssueBrief[] }[] = [
    { id: "assigned", label: "Assigned to me", icon: ListChecks, items: data?.assigned },
    { id: "recent", label: "Recently updated", icon: History, items: data?.recent },
    { id: "watching", label: "Watching", icon: Eye, items: data?.watching },
  ];
  const items = tabs.find((t) => t.id === tab)?.items;

  return (
    <AppShell title="Your work">
      <div className="surface-hero mb-8 rounded-3xl p-8 shadow-xl">
        <div className="relative">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-aqua-300">
            <Sparkles className="h-3.5 w-3.5" /> Your work
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Pick up where you left off</h2>
          <p className="mt-1 text-ink-300">Everything assigned to you across projects, in one place.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            {[
              { label: "Open issues", value: stats?.assigned_open, icon: ListChecks },
              { label: "Due this week", value: stats?.due_this_week, icon: CalendarClock },
              { label: "Done this week", value: stats?.done_this_week, icon: CheckCircle2 },
              { label: "Open story points", value: stats?.story_points_open, icon: Flame },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/[0.08] bg-white/[0.05] p-4 backdrop-blur">
                <s.icon className="h-5 w-5 text-aqua-300" />
                <p className="mt-2 text-2xl font-bold">{s.value ?? "–"}</p>
                <p className="text-xs text-ink-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-ink-900">Recent projects</h3>
          <Link to="/work/projects" className="text-sm font-semibold text-brand-700 hover:underline">View all projects</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data?.projects.slice(0, 4).map((p) => (
            <Link key={p.id} to={`/work/projects/${p.id}/board`} className="card-hover flex items-center gap-3 p-4">
              <ProjectAvatar project={p} size={40} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink-900">{p.name}</p>
                <p className="text-xs text-ink-500">{p.issue_stats.total - p.issue_stats.done} open issues</p>
              </div>
            </Link>
          ))}
          {data && data.projects.length === 0 && <p className="text-sm text-ink-400">You are not a member of any project yet.</p>}
        </div>
      </div>

      <div className="card">
        <div className="flex gap-1 border-b border-ink-200 px-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium ${tab === t.id ? "border-brand-600 text-brand-700" : "border-transparent text-ink-500 hover:text-ink-800"}`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
              {t.items && <span className="rounded-full bg-ink-100 px-1.5 text-xs text-ink-600">{t.items.length}</span>}
            </button>
          ))}
        </div>
        <ul>
          {!data && [0, 1, 2].map((i) => <li key={i} className="m-3 h-10 animate-pulse rounded bg-ink-100" />)}
          {items?.map((i) => (
            <li key={i.id}>
              <button onClick={() => openIssue(i)} className="flex w-full items-center gap-3 border-b border-ink-100 px-5 py-3 text-left text-sm last:border-0 hover:bg-brand-50/40">
                <IssueTypeIcon type={i.issue_type} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink-800">{i.summary}</p>
                  <p className="text-xs text-ink-500">{i.key} · {projectKey(i.project)} · updated {timeAgo(i.updated_at)}</p>
                </div>
                {i.due_date && <span className="hidden text-xs text-ink-500 sm:inline">Due {new Date(i.due_date).toLocaleDateString()}</span>}
                <PriorityIcon priority={i.priority} />
                <StatusLozenge name={i.status.name} category={i.status.category} />
                <Avatar name={i.assignee?.name} src={i.assignee?.avatar} size={24} />
              </button>
            </li>
          ))}
          {items?.length === 0 && (
            <li className="px-5 py-14 text-center text-sm text-ink-400">
              {tab === "assigned" ? "Nothing assigned to you. Enjoy the calm ☕" : "Nothing here yet."}
            </li>
          )}
        </ul>
      </div>
    </AppShell>
  );
};

export default YourWorkPage;
