import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Columns3, FolderKanban, Plus, Rows3, Search } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { EmptyState, Modal, PageHeader } from "@/shared/components/ui";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import type { Person, Project, ProjectType } from "../types";
import { Avatar } from "../components/icons";
import { ProjectAvatar } from "../components/ProjectLayout";

const suggestKey = (name: string) => {
  const words = name.toUpperCase().match(/[A-Z0-9]+/g) ?? [];
  if (words.length > 1) return words.map((w) => w[0]).join("").slice(0, 4);
  return (words[0] ?? "").slice(0, 4);
};

const CreateProjectModal: React.FC<{ onClose: () => void; onCreated: (p: Project) => void }> = ({ onClose, onCreated }) => {
  const [people, setPeople] = useState<Person[]>([]);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [keyTouched, setKeyTouched] = useState(false);
  const [type, setType] = useState<ProjectType>("scrum");
  const [lead, setLead] = useState<number | "">("");
  const [members, setMembers] = useState<number[]>([]);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    workApi.people().then(setPeople).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!keyTouched) setKey(suggestKey(name));
  }, [name, keyTouched]);

  const submit = async () => {
    setBusy(true);
    try {
      const p = await workApi.createProject({
        name,
        key: key || undefined,
        project_type: type,
        description,
        lead_id: lead || null,
        member_ids: Array.from(new Set([...members, ...(lead ? [lead] : [])])),
      });
      toast.success(`${p.name} created`, `Issues will be keyed ${p.key}-1, ${p.key}-2…`);
      onCreated(p);
    } catch (e) {
      toast.error("Could not create project", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const templates: { value: ProjectType; title: string; text: string; icon: React.ElementType }[] = [
    { value: "scrum", title: "Scrum", text: "Plan sprints from a backlog, then track them on a board.", icon: Rows3 },
    { value: "kanban", title: "Kanban", text: "Visualise a continuous flow of work on a board.", icon: Columns3 },
  ];

  return (
    <Modal
      title="Create project"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !name.trim()} onClick={submit}>{busy ? "Creating…" : "Create project"}</button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={`flex gap-3 rounded-2xl border p-4 text-left transition ${type === t.value ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20" : "border-ink-200 hover:border-ink-300"}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${type === t.value ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500"}`}>
                <t.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-ink-900">{t.title}</span>
                <span className="text-xs text-ink-500">{t.text}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <label className="block">
            <span className="form-label">Name *</span>
            <input className="form-input" autoFocus placeholder="e.g. Mobile App Revamp" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <span className="form-label">Key</span>
            <input
              className="form-input uppercase"
              maxLength={10}
              value={key}
              onChange={(e) => {
                setKeyTouched(true);
                setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
              }}
            />
          </label>
        </div>
        <label className="block">
          <span className="form-label">Project lead</span>
          <select className="form-input" value={lead} onChange={(e) => setLead(e.target.value ? Number(e.target.value) : "")}>
            <option value="">Select a lead</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}{p.designation ? ` · ${p.designation}` : ""}</option>)}
          </select>
        </label>
        <div>
          <span className="form-label">Team members</span>
          <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
            {people.map((p) => {
              const on = members.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => setMembers(on ? members.filter((x) => x !== p.id) : [...members, p.id])}
                  className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-medium transition ${on ? "border-brand-200 bg-brand-50 text-brand-800" : "border-ink-200 text-ink-500 hover:bg-ink-50"}`}
                >
                  <Avatar name={p.name} src={p.avatar} size={22} /> {p.name}
                </button>
              );
            })}
            {people.length === 0 && <p className="text-xs text-ink-400">No employees found.</p>}
          </div>
        </div>
        <label className="block">
          <span className="form-label">Description</span>
          <textarea className="form-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
    </Modal>
  );
};

const ProjectsDirectory: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    workApi.projects().then(setProjects).catch((e: Error) => {
      toast.error("Could not load projects", e.message);
      setProjects([]);
    });
  }, []);

  const shown = useMemo(
    () => (projects ?? []).filter((p) => !q || `${p.name} ${p.key}`.toLowerCase().includes(q.toLowerCase())),
    [projects, q],
  );

  return (
    <AppShell title="Projects">
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Plan, track and ship work across your teams."
        actions={
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input className="form-input w-60 pl-9" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" /> Create project
            </button>
          </>
        }
      />

      {!projects && <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-ink-100" />)}</div>}

      {projects && shown.length === 0 && (
        <div className="card">
          <EmptyState
            icon={FolderKanban}
            title={q ? "No matching projects" : "No projects yet"}
            description="Create your first project to start planning sprints and tracking issues."
            action={<button className="btn-primary" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Create project</button>}
          />
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => {
          const pct = p.issue_stats.total ? Math.round((p.issue_stats.done / p.issue_stats.total) * 100) : 0;
          return (
            <Link key={p.id} to={`/work/projects/${p.id}/${p.project_type === "kanban" ? "board" : "backlog"}`} className="card-hover group flex flex-col p-5">
              <div className="flex items-start gap-3">
                <ProjectAvatar project={p} size={44} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-ink-900 group-hover:text-brand-700">{p.name}</h3>
                  <p className="text-xs text-ink-500">
                    {p.key} · {p.project_type === "kanban" ? "Kanban" : "Scrum"}
                  </p>
                </div>
              </div>
              {p.description && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{p.description}</p>}
              <div className="mt-auto pt-5">
                <div className="mb-1.5 flex justify-between text-xs text-ink-500">
                  <span>{p.issue_stats.done}/{p.issue_stats.total} issues done</span>
                  <span className="font-semibold text-ink-700">{pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-aqua-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {p.members.slice(0, 5).map((m) => <Avatar key={m.id} name={m.name} src={m.avatar} size={26} className="ring-2 ring-white" />)}
                    {p.members.length > 5 && <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ink-100 text-[10px] font-bold text-ink-600 ring-2 ring-white">+{p.members.length - 5}</span>}
                  </div>
                  {p.lead && <span className="text-xs text-ink-500">Lead: <b className="font-medium text-ink-700">{p.lead.name}</b></span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {creating && (
        <CreateProjectModal
          onClose={() => setCreating(false)}
          onCreated={(p) => navigate(`/work/projects/${p.id}/${p.project_type === "kanban" ? "board" : "backlog"}`)}
        />
      )}
    </AppShell>
  );
};

export default ProjectsDirectory;
