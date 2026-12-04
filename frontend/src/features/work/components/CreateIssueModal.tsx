import React, { useMemo, useState } from "react";
import Modal from "@/shared/components/ui/Modal";
import { RichTextEditor } from "@/shared/components/editor/RichText";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import type { Issue, IssueTypeKey, IssueWrite, PriorityKey, Project, ProjectMeta } from "../types";
import { ISSUE_TYPES, IssueTypeIcon, PRIORITIES } from "./icons";

interface Props {
  project: Project;
  meta: ProjectMeta;
  onClose: () => void;
  onCreated: (issue: Issue) => void;
  defaults?: Partial<IssueWrite>;
}

const CreateIssueModal: React.FC<Props> = ({ project, meta, onClose, onCreated, defaults = {} }) => {
  const [form, setForm] = useState<IssueWrite>({
    issue_type: "story",
    priority: "medium",
    summary: "",
    description: "",
    assignee_id: null,
    parent_id: null,
    sprint_id: project.project_type === "scrum" ? null : undefined,
    story_points: null,
    label_ids: [],
    ...defaults,
  });
  const [saving, setSaving] = useState(false);
  const [another, setAnother] = useState(false);
  const set = <K extends keyof IssueWrite>(k: K, v: IssueWrite[K]) => setForm((f) => ({ ...f, [k]: v }));

  const parentOptions = useMemo(() => {
    if (form.issue_type === "epic") return [];
    if (form.issue_type === "subtask") return null; // loaded lazily below
    return meta.epics;
  }, [form.issue_type, meta.epics]);

  const [subtaskParents, setSubtaskParents] = useState<{ id: number; key: string; summary: string }[]>([]);
  React.useEffect(() => {
    if (form.issue_type !== "subtask") return;
    workApi.issues(project.id, { type: ["story", "task", "bug"] }).then((r) => setSubtaskParents(r.results));
  }, [form.issue_type, project.id]);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!form.summary?.trim()) return toast.warning("Summary is required");
    setSaving(true);
    try {
      const body: IssueWrite = { ...form, project: project.id, summary: form.summary.trim() };
      if (body.story_points === "" || body.story_points == null) body.story_points = null;
      const issue = await workApi.createIssue(body);
      toast.success(`${issue.key} created`, issue.summary);
      if (another) {
        setForm((f) => ({ ...f, summary: "", description: "" }));
        onCreated(issue);
      } else onCreated(issue);
    } catch (err) {
      toast.error("Could not create issue", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={<>Create issue <span className="ml-1 text-sm font-medium text-ink-400">in {project.name}</span></>}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <label className="mr-auto flex items-center gap-2 text-sm text-ink-600">
            <input type="checkbox" checked={another} onChange={(e) => setAnother(e.target.checked)} /> Create another
          </label>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => submit()} disabled={saving}>{saving ? "Creating…" : "Create"}</button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label">Issue type</label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ISSUE_TYPES) as IssueTypeKey[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, issue_type: t, parent_id: null }))}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    form.issue_type === t ? "border-brand-300 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600 hover:bg-ink-50"
                  }`}
                >
                  <IssueTypeIcon type={t} /> {ISSUE_TYPES[t].label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="form-label">Priority</label>
            <select className="form-input" value={form.priority} onChange={(e) => set("priority", e.target.value as PriorityKey)}>
              {(Object.keys(PRIORITIES) as PriorityKey[]).map((p) => <option key={p} value={p}>{PRIORITIES[p].label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="form-label">Summary *</label>
          <input autoFocus className="form-input" value={form.summary} onChange={(e) => set("summary", e.target.value)} placeholder="What needs to be done?" maxLength={255} />
        </div>

        <div>
          <label className="form-label">Description</label>
          <RichTextEditor value={form.description ?? ""} onChange={(v) => set("description", v)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label">Assignee</label>
            <select className="form-input" value={form.assignee_id ?? ""} onChange={(e) => set("assignee_id", e.target.value ? Number(e.target.value) : null)}>
              <option value="">Unassigned</option>
              {meta.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          {form.issue_type !== "epic" && (
            <div>
              <label className="form-label">{form.issue_type === "subtask" ? "Parent issue *" : "Epic"}</label>
              <select className="form-input" value={form.parent_id ?? ""} onChange={(e) => set("parent_id", e.target.value ? Number(e.target.value) : null)}>
                <option value="">{form.issue_type === "subtask" ? "Select parent…" : "None"}</option>
                {(parentOptions ?? subtaskParents).map((p) => <option key={p.id} value={p.id}>{p.key} · {p.summary}</option>)}
              </select>
            </div>
          )}
          {project.project_type === "scrum" && form.issue_type !== "epic" && (
            <div>
              <label className="form-label">Sprint</label>
              <select className="form-input" value={form.sprint_id ?? ""} onChange={(e) => set("sprint_id", e.target.value ? Number(e.target.value) : null)}>
                <option value="">Backlog</option>
                {meta.sprints.map((s) => <option key={s.id} value={s.id}>{s.name}{s.state === "active" ? " (active)" : ""}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="form-label">Story points</label>
            <input type="number" min={0} step={0.5} className="form-input" value={form.story_points ?? ""} onChange={(e) => set("story_points", e.target.value)} />
          </div>
          <div>
            <label className="form-label">Due date</label>
            <input type="date" className="form-input" value={form.due_date ?? ""} onChange={(e) => set("due_date", e.target.value || null)} />
          </div>
          {meta.labels.length > 0 && (
            <div className="sm:col-span-2">
              <label className="form-label">Labels</label>
              <div className="flex flex-wrap gap-1.5">
                {meta.labels.map((l) => {
                  const on = form.label_ids?.includes(l.id);
                  return (
                    <button
                      type="button"
                      key={l.id}
                      onClick={() => set("label_ids", on ? form.label_ids!.filter((x) => x !== l.id) : [...(form.label_ids ?? []), l.id])}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${on ? "border-brand-300 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"}`}
                    >
                      {l.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default CreateIssueModal;
