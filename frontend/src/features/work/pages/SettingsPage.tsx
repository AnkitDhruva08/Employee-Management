import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import { useProject } from "../ProjectContext";
import type { StatusCategory } from "../types";
import { Avatar, LABEL_COLORS, LabelChip, StatusLozenge } from "../components/icons";

const SettingsPage: React.FC = () => {
  const { project, meta, reloadMeta, reloadProject } = useProject();
  const navigate = useNavigate();
  const [details, setDetails] = useState({
    name: project.name,
    description: project.description ?? "",
    project_type: project.project_type,
    lead_id: project.lead?.id ?? "",
    end_date: project.end_date ?? "",
  });
  const [status, setStatus] = useState<{ name: string; category: StatusCategory }>({ name: "", category: "in_progress" });
  const [label, setLabel] = useState({ name: "", color: "blue" });
  const [members, setMembers] = useState<number[]>(project.members.map((m) => m.id));

  const fail = (e: unknown) => toast.error("Something went wrong", (e as Error).message);

  const saveDetails = async () => {
    try {
      await workApi.updateProject(project.id, { ...details, lead_id: details.lead_id || null, member_ids: members });
      await Promise.all([reloadProject(), reloadMeta()]);
      toast.success("Project updated");
    } catch (e) {
      fail(e);
    }
  };

  const addStatus = async () => {
    if (!status.name.trim()) return;
    try {
      await workApi.addStatus(project.id, status);
      setStatus({ name: "", category: "in_progress" });
      reloadMeta();
    } catch (e) {
      fail(e);
    }
  };

  const moveStatus = async (idx: number, dir: -1 | 1) => {
    const ids = meta.statuses.map((s) => s.id);
    const j = idx + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[idx], ids[j]] = [ids[j], ids[idx]];
    await workApi.reorderStatuses(ids).catch(fail);
    reloadMeta();
  };

  const removeStatus = async (id: number) => {
    if (!window.confirm("Delete this status? Issues in it must be moved first.")) return;
    try {
      await workApi.deleteStatus(id);
      reloadMeta();
    } catch (e) {
      fail(e);
    }
  };

  const addLabel = async () => {
    if (!label.name.trim()) return;
    try {
      await workApi.addLabel(project.id, label);
      setLabel({ name: "", color: "blue" });
      reloadMeta();
    } catch (e) {
      fail(e);
    }
  };

  const archive = async () => {
    if (!window.confirm(`Archive ${project.name}? It will disappear from project lists.`)) return;
    try {
      await workApi.archiveProject(project.id);
      toast.success("Project archived");
      navigate("/work/projects");
    } catch (e) {
      fail(e);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="card p-6">
        <h3 className="font-semibold text-ink-900">Details</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="form-label">Name</span>
            <input className="form-input" value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="form-label">Key</span>
            <input className="form-input bg-ink-50" value={project.key} disabled />
          </label>
          <label className="block">
            <span className="form-label">Template</span>
            <select className="form-input" value={details.project_type} onChange={(e) => setDetails({ ...details, project_type: e.target.value as typeof details.project_type })}>
              <option value="scrum">Scrum: sprints, backlog, board</option>
              <option value="kanban">Kanban: continuous flow board</option>
            </select>
          </label>
          <label className="block">
            <span className="form-label">Project lead</span>
            <select className="form-input" value={details.lead_id} onChange={(e) => setDetails({ ...details, lead_id: e.target.value ? Number(e.target.value) : "" })}>
              <option value="">No lead</option>
              {meta.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="form-label">Target end date</span>
            <input type="date" className="form-input" value={details.end_date} onChange={(e) => setDetails({ ...details, end_date: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="form-label">Description</span>
            <textarea className="form-input" rows={3} value={details.description} onChange={(e) => setDetails({ ...details, description: e.target.value })} />
          </label>
        </div>

        <h4 className="mt-6 text-sm font-semibold text-ink-900">People</h4>
        <p className="text-xs text-ink-500">Members can see the project and be assigned issues.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {meta.members.concat(project.members.filter((m) => !meta.members.some((x) => x.id === m.id))).map((m) => {
            const on = members.includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => setMembers(on ? members.filter((x) => x !== m.id) : [...members, m.id])}
                className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-medium transition ${on ? "border-brand-200 bg-brand-50 text-brand-800" : "border-ink-200 text-ink-500 hover:bg-ink-50"}`}
              >
                <Avatar name={m.name} src={m.avatar} size={22} /> {m.name}
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex justify-end">
          <button className="btn-primary" onClick={saveDetails}><Save className="h-4 w-4" /> Save changes</button>
        </div>
      </section>

      <section className="card p-6">
        <h3 className="font-semibold text-ink-900">Workflow</h3>
        <p className="text-xs text-ink-500">Statuses become board columns, in this order. The category drives reports and resolution.</p>
        <ul className="mt-4 divide-y divide-ink-100 rounded-xl border border-ink-200">
          {meta.statuses.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-6 text-xs font-semibold text-ink-400">{i + 1}</span>
              <StatusLozenge name={s.name} category={s.category} />
              <span className="flex-1 text-xs text-ink-500">{s.category === "todo" ? "To do" : s.category === "in_progress" ? "In progress" : "Done"} category</span>
              <button className="btn-ghost px-1.5 py-1" disabled={i === 0} onClick={() => moveStatus(i, -1)}><ArrowUp className="h-4 w-4" /></button>
              <button className="btn-ghost px-1.5 py-1" disabled={i === meta.statuses.length - 1} onClick={() => moveStatus(i, 1)}><ArrowDown className="h-4 w-4" /></button>
              <button className="btn-ghost px-1.5 py-1 hover:text-red-600" onClick={() => removeStatus(s.id)}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className="form-input w-56" placeholder="New status, e.g. QA" value={status.name} onChange={(e) => setStatus({ ...status, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && addStatus()} />
          <select className="form-input w-44" value={status.category} onChange={(e) => setStatus({ ...status, category: e.target.value as StatusCategory })}>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <button className="btn-secondary" onClick={addStatus}><Plus className="h-4 w-4" /> Add status</button>
        </div>
      </section>

      <section className="card p-6">
        <h3 className="font-semibold text-ink-900">Labels</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {meta.labels.map((l) => <LabelChip key={l.id} name={l.name} color={l.color} />)}
          {meta.labels.length === 0 && <p className="text-sm text-ink-400">No labels yet.</p>}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input className="form-input w-56" placeholder="Label name" value={label.name} onChange={(e) => setLabel({ ...label, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && addLabel()} />
          <div className="flex gap-1">
            {Object.keys(LABEL_COLORS).map((c) => (
              <button key={c} onClick={() => setLabel({ ...label, color: c })} className={`rounded-md p-0.5 ${label.color === c ? "ring-2 ring-brand-500" : ""}`}>
                <LabelChip name={c} color={c} />
              </button>
            ))}
          </div>
          <button className="btn-secondary" onClick={addLabel}><Plus className="h-4 w-4" /> Add label</button>
        </div>
      </section>

      <section className="card border-red-200 p-6">
        <h3 className="font-semibold text-red-700">Danger zone</h3>
        <p className="mt-1 text-sm text-ink-500">Archiving hides the project and its issues from everyone. Its data is kept.</p>
        <button className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50" onClick={archive}>
          <Trash2 className="h-4 w-4" /> Archive project
        </button>
      </section>
    </div>
  );
};

export default SettingsPage;
