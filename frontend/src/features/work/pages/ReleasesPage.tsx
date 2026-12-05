import React, { useCallback, useEffect, useState } from "react";
import { Plus, Rocket } from "lucide-react";
import Modal from "@/shared/components/ui/Modal";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import { useProject } from "../ProjectContext";
import type { Version } from "../types";

const ReleasesPage: React.FC = () => {
  const { project, version, reloadMeta } = useProject();
  const [items, setItems] = useState<Version[] | null>(null);
  const [form, setForm] = useState<Partial<Version> | null>(null);

  const load = useCallback(() => workApi.versions(project.id).then(setItems).catch(() => setItems([])), [project.id]);
  useEffect(() => {
    load();
  }, [load, version]);

  const save = async () => {
    if (!form?.name?.trim()) return;
    try {
      if (form.id) await workApi.updateVersion(form.id, form);
      else await workApi.addVersion(project.id, form);
      setForm(null);
      load();
      reloadMeta();
    } catch (e) {
      toast.error("Could not save version", (e as Error).message);
    }
  };

  const toggleRelease = async (v: Version) => {
    await workApi.updateVersion(v.id, { released: !v.released, release_date: v.release_date || new Date().toISOString().slice(0, 10) });
    toast.success(v.released ? `${v.name} unreleased` : `${v.name} released 🚀`);
    load();
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-ink-900">Releases</h3>
          <p className="text-sm text-ink-500">Group issues into versions and track progress to launch. Set an issue's fix version from its detail view.</p>
        </div>
        <button className="btn-primary" onClick={() => setForm({ name: "" })}>
          <Plus className="h-4 w-4" /> Create version
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50/80 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <th className="px-4 py-2.5">Version</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="w-64 px-4 py-2.5">Progress</th>
              <th className="px-4 py-2.5">Start</th>
              <th className="px-4 py-2.5">Release</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items?.map((v) => {
              const pct = v.issue_count ? Math.round(((v.done_count ?? 0) / v.issue_count) * 100) : 0;
              const overdue = !v.released && v.release_date && new Date(v.release_date) < new Date();
              return (
                <tr key={v.id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                  <td className="px-4 py-3">
                    <button className="font-semibold text-brand-700 hover:underline" onClick={() => setForm(v)}>{v.name}</button>
                    {v.description && <p className="text-xs text-ink-500">{v.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {v.released ? <span className="badge-green">Released</span> : overdue ? <span className="badge-red">Overdue</span> : <span className="badge-blue">Unreleased</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-ink-500">{v.done_count ?? 0}/{v.issue_count ?? 0}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{v.start_date ? new Date(v.start_date).toLocaleDateString() : "–"}</td>
                  <td className="px-4 py-3 text-ink-600">{v.release_date ? new Date(v.release_date).toLocaleDateString() : "–"}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => toggleRelease(v)}>
                      <Rocket className="h-3.5 w-3.5" /> {v.released ? "Unrelease" : "Release"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {items?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center">
                  <Rocket className="mx-auto h-10 w-10 text-ink-300" />
                  <p className="mt-3 text-sm text-ink-500">No versions yet. Create one to plan your next release.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal
          title={form.id ? `Edit ${form.name}` : "Create version"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={!form.name?.trim()}>Save</button>
            </>
          }
        >
          <div className="space-y-4">
            <label className="block">
              <span className="form-label">Name</span>
              <input className="form-input" autoFocus placeholder="e.g. v1.2.0" value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="form-label">Start date</span>
                <input type="date" className="form-input" value={form.start_date ?? ""} onChange={(e) => setForm({ ...form, start_date: e.target.value || null })} />
              </label>
              <label className="block">
                <span className="form-label">Release date</span>
                <input type="date" className="form-input" value={form.release_date ?? ""} onChange={(e) => setForm({ ...form, release_date: e.target.value || null })} />
              </label>
            </div>
            <label className="block">
              <span className="form-label">Description</span>
              <textarea className="form-input" rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ReleasesPage;
