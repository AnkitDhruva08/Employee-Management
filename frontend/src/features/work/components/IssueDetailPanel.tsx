import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock,
  Copy,
  Eye,
  EyeOff,
  Link2,
  ListTree,
  Maximize2,
  Paperclip,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { RichTextEditor, RichTextView } from "@/shared/components/editor/RichText";
import { toast } from "@/shared/components/feedback/Toast";
import { mediaUrl } from "@/config";
import { workApi } from "../api";
import type { Activity, Attachment, Comment, Issue, IssueWrite, PriorityKey, ProjectMeta, WorkLog } from "../types";
import {
  Avatar,
  formatMinutes,
  ISSUE_TYPES,
  IssueTypeIcon,
  LabelChip,
  parseDuration,
  PRIORITIES,
  PriorityIcon,
  StatusLozenge,
  timeAgo,
} from "./icons";

interface Props {
  issueKey: string;
  meta: ProjectMeta;
  onClose: () => void;
  onChanged: () => void;
  /** render inline (full page) instead of as a slide-over */
  inline?: boolean;
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="grid grid-cols-[110px_1fr] items-center gap-3 py-1.5">
    <span className="text-xs font-semibold text-ink-500">{label}</span>
    <div className="min-w-0 text-sm text-ink-800">{children}</div>
  </div>
);

const selectCls = "w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm hover:border-ink-200 hover:bg-ink-50 cursor-pointer";

const IssueDetailPanel: React.FC<Props> = ({ issueKey, meta, onClose, onChanged, inline = false }) => {
  const [issue, setIssue] = useState<Issue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"comments" | "history" | "worklog">("comments");
  const [comments, setComments] = useState<Comment[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [worklogs, setWorklogs] = useState<WorkLog[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [editingSummary, setEditingSummary] = useState(false);
  const [summary, setSummary] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [desc, setDesc] = useState("");
  const [newComment, setNewComment] = useState("");
  const [subtaskText, setSubtaskText] = useState<string | null>(null);
  const [linkForm, setLinkForm] = useState<{ key: string; type: string } | null>(null);
  const [logText, setLogText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const data = await workApi.issue(issueKey);
      setIssue(data);
      setSummary(data.summary);
      setDesc(data.description);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [issueKey]);

  const loadTab = useCallback(async () => {
    if (tab === "comments") setComments(await workApi.comments(issueKey));
    if (tab === "history") setActivity(await workApi.activity(issueKey));
    if (tab === "worklog") setWorklogs(await workApi.worklogs(issueKey));
  }, [tab, issueKey]);

  useEffect(() => {
    setIssue(null);
    load();
    workApi.attachments(issueKey).then(setAttachments).catch(() => undefined);
  }, [load, issueKey]);
  useEffect(() => {
    loadTab().catch(() => undefined);
  }, [loadTab]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !inline && !(e.target as HTMLElement).closest(".ProseMirror")) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, inline]);

  const save = async (body: IssueWrite) => {
    if (!issue) return;
    try {
      const updated = await workApi.updateIssue(issue.key, body);
      setIssue(updated);
      onChanged();
      if (tab === "history") loadTab();
    } catch (e) {
      toast.error("Update failed", (e as Error).message);
    }
  };

  const addComment = async () => {
    if (!issue || !newComment.replace(/<[^>]*>/g, "").trim()) return;
    await workApi.addComment(issue.key, newComment);
    setNewComment("");
    setComments(await workApi.comments(issue.key));
  };

  const addSubtask = async () => {
    if (!issue || !subtaskText?.trim()) return;
    try {
      await workApi.createIssue({ project: issue.project, issue_type: "subtask", summary: subtaskText.trim(), parent_id: issue.id, sprint_id: issue.sprint });
      setSubtaskText(null);
      await load();
      onChanged();
    } catch (e) {
      toast.error("Could not add sub-task", (e as Error).message);
    }
  };

  const addLink = async () => {
    if (!issue || !linkForm?.key.trim()) return;
    try {
      await workApi.link(issue.key, linkForm.key.trim().toUpperCase(), linkForm.type);
      setLinkForm(null);
      load();
    } catch (e) {
      toast.error("Could not link issue", (e as Error).message);
    }
  };

  const logWork = async () => {
    if (!issue) return;
    const minutes = parseDuration(logText);
    if (!minutes) return toast.warning("Use a format like 2h 30m or 1d");
    await workApi.logWork(issue.key, minutes, "");
    setLogText("");
    await load();
    setWorklogs(await workApi.worklogs(issue.key));
  };

  const upload = async (file?: File | null) => {
    if (!issue || !file) return;
    try {
      const att = await workApi.upload(issue.key, file);
      setAttachments((a) => [...a, att]);
    } catch (e) {
      toast.error("Upload failed", (e as Error).message);
    }
  };

  const remove = async () => {
    if (!issue || !window.confirm(`Delete ${issue.key}? This cannot be undone.`)) return;
    await workApi.deleteIssue(issue.key);
    toast.success(`${issue.key} deleted`);
    onChanged();
    onClose();
  };

  const toggleWatch = async () => {
    if (!issue) return;
    const r = await workApi.watch(issue.key, !issue.is_watching);
    setIssue({ ...issue, is_watching: r.watching, watcher_count: r.watcher_count });
  };

  const body = (
    <div className={`flex h-full flex-col bg-white ${inline ? "card" : ""}`}>
      {/* top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-6 py-3">
        <div className="flex min-w-0 items-center gap-2 text-sm text-ink-500">
          {issue?.parent && (
            <>
              <IssueTypeIcon type={issue.parent.issue_type} />
              <button className="font-medium hover:text-brand-600 hover:underline" onClick={() => setIssueFromLink(issue.parent!.key)}>{issue.parent.key}</button>
              <span>/</span>
            </>
          )}
          {issue && <IssueTypeIcon type={issue.issue_type} />}
          <span className="font-semibold text-ink-700">{issueKey}</span>
        </div>
        <div className="flex items-center gap-1">
          {issue && (
            <>
              <button onClick={toggleWatch} className="btn-ghost px-2 py-1.5 text-xs" title={issue.is_watching ? "Stop watching" : "Watch"}>
                {issue.is_watching ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {issue.watcher_count}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/work/projects/${issue.project}/issues/${issue.key}`);
                  toast.info("Link copied");
                }}
                className="btn-ghost px-2 py-1.5"
                title="Copy link"
              >
                <Copy className="h-4 w-4" />
              </button>
              {!inline && (
                <Link to={`/work/projects/${issue.project}/issues/${issue.key}`} className="btn-ghost px-2 py-1.5" title="Open full page">
                  <Maximize2 className="h-4 w-4" />
                </Link>
              )}
              <button onClick={remove} className="btn-ghost px-2 py-1.5 hover:text-red-600" title="Delete issue">
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
          {!inline && (
            <button onClick={onClose} className="btn-ghost px-2 py-1.5" title="Close (Esc)">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {error && <p className="p-6 text-sm text-red-600">{error}</p>}
      {!issue && !error && (
        <div className="space-y-3 p-6">
          <div className="h-7 w-2/3 animate-pulse rounded bg-ink-100" />
          <div className="h-32 animate-pulse rounded bg-ink-100" />
        </div>
      )}

      {issue && (
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-[1fr_320px]">
          {/* main column */}
          <div className="space-y-6 p-6">
            {editingSummary ? (
              <input
                autoFocus
                className="form-input text-xl font-semibold"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                onBlur={() => {
                  setEditingSummary(false);
                  if (summary.trim() && summary !== issue.summary) save({ summary: summary.trim() });
                }}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              />
            ) : (
              <h2 onClick={() => setEditingSummary(true)} className="-mx-2 cursor-text rounded-lg px-2 py-1 text-xl font-semibold text-ink-900 hover:bg-ink-50">
                {issue.summary}
              </h2>
            )}

            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => fileRef.current?.click()}>
                <Paperclip className="h-3.5 w-3.5" /> Attach
              </button>
              {issue.issue_type !== "subtask" && issue.issue_type !== "epic" && (
                <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setSubtaskText("")}>
                  <ListTree className="h-3.5 w-3.5" /> Add sub-task
                </button>
              )}
              <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setLinkForm({ key: "", type: "relates" })}>
                <Link2 className="h-3.5 w-3.5" /> Link issue
              </button>
              <input ref={fileRef} type="file" hidden onChange={(e) => upload(e.target.files?.[0])} />
            </div>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink-900">Description</h3>
              {editingDesc ? (
                <div className="space-y-2">
                  <RichTextEditor value={desc} onChange={setDesc} autoFocus />
                  <div className="flex gap-2">
                    <button className="btn-primary px-3 py-1.5 text-xs" onClick={() => { setEditingDesc(false); save({ description: desc }); }}>Save</button>
                    <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => { setEditingDesc(false); setDesc(issue.description); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div onClick={() => setEditingDesc(true)} className="-mx-2 cursor-text rounded-lg px-2 py-1 hover:bg-ink-50">
                  <RichTextView html={issue.description} empty="Add a description…" />
                </div>
              )}
            </section>

            {attachments.length > 0 && (
              <section>
                <h3 className="mb-2 text-sm font-semibold text-ink-900">Attachments ({attachments.length})</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {attachments.map((a) => (
                    <a key={a.id} href={mediaUrl(a.file) ?? "#"} target="_blank" rel="noreferrer" className="card-hover flex items-center gap-2 p-2.5 text-xs text-ink-700">
                      <Paperclip className="h-4 w-4 shrink-0 text-ink-400" /> <span className="truncate">{a.name}</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {(issue.children.length > 0 || subtaskText !== null) && (
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink-900">
                    {issue.issue_type === "epic" ? "Child issues" : "Sub-tasks"}
                  </h3>
                  {issue.children.length > 0 && (
                    <span className="text-xs text-ink-500">
                      {issue.children.filter((c) => c.status.category === "done").length} of {issue.children.length} done
                    </span>
                  )}
                </div>
                {issue.children.length > 0 && (
                  <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${(issue.children.filter((c) => c.status.category === "done").length / issue.children.length) * 100}%` }}
                    />
                  </div>
                )}
                <div className="overflow-hidden rounded-xl border border-ink-200">
                  {issue.children.map((c) => (
                    <button key={c.id} onClick={() => setIssueFromLink(c.key)} className="flex w-full items-center gap-2 border-b border-ink-100 px-3 py-2 text-left text-sm last:border-0 hover:bg-ink-50">
                      <IssueTypeIcon type={c.issue_type} />
                      <span className="w-16 shrink-0 text-xs font-semibold text-ink-500">{c.key}</span>
                      <span className="flex-1 truncate">{c.summary}</span>
                      <PriorityIcon priority={c.priority} />
                      <Avatar name={c.assignee?.name} size={22} />
                      <StatusLozenge name={c.status.name} category={c.status.category} />
                    </button>
                  ))}
                  {subtaskText !== null && (
                    <div className="flex gap-2 p-2">
                      <input
                        autoFocus
                        className="form-input py-1.5"
                        placeholder="What needs to be done?"
                        value={subtaskText}
                        onChange={(e) => setSubtaskText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addSubtask()}
                      />
                      <button className="btn-primary px-3 py-1.5 text-xs" onClick={addSubtask}>Create</button>
                      <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setSubtaskText(null)}>Cancel</button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {(issue.links.length > 0 || linkForm) && (
              <section>
                <h3 className="mb-2 text-sm font-semibold text-ink-900">Linked issues</h3>
                <div className="space-y-1.5">
                  {issue.links.map((l) => (
                    <div key={l.id} className="group flex items-center gap-2 rounded-lg border border-ink-200 px-3 py-2 text-sm">
                      <span className="w-24 shrink-0 text-xs text-ink-500">
                        {l.type === "blocks" ? (l.direction === "outward" ? "blocks" : "is blocked by") : l.type === "relates" ? "relates to" : l.direction === "outward" ? l.type : `is ${l.type.replace(/s$/, "")}d by`}
                      </span>
                      <button onClick={() => setIssueFromLink(l.issue.key)} className="font-semibold text-brand-700 hover:underline">{l.issue.key}</button>
                      <span className="flex-1 truncate text-ink-700">{l.issue.summary}</span>
                      <StatusLozenge name={l.issue.status} category={l.issue.category} />
                      <button
                        className="text-ink-300 opacity-0 hover:text-red-600 group-hover:opacity-100"
                        onClick={async () => { await workApi.unlink(issue.key, l.id); load(); }}
                        title="Remove link"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {linkForm && (
                    <div className="flex flex-wrap gap-2">
                      <select className="form-input w-40 py-1.5" value={linkForm.type} onChange={(e) => setLinkForm({ ...linkForm, type: e.target.value })}>
                        <option value="relates">relates to</option>
                        <option value="blocks">blocks</option>
                        <option value="duplicates">duplicates</option>
                        <option value="clones">clones</option>
                      </select>
                      <input
                        autoFocus
                        className="form-input w-40 py-1.5 uppercase"
                        placeholder="e.g. EPR-12"
                        value={linkForm.key}
                        onChange={(e) => setLinkForm({ ...linkForm, key: e.target.value })}
                        onKeyDown={(e) => e.key === "Enter" && addLink()}
                      />
                      <button className="btn-primary px-3 py-1.5 text-xs" onClick={addLink}>Link</button>
                      <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setLinkForm(null)}>Cancel</button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* activity tabs */}
            <section>
              <div className="mb-4 flex gap-1 border-b border-ink-200">
                {(["comments", "history", "worklog"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium capitalize ${tab === t ? "border-brand-600 text-brand-700" : "border-transparent text-ink-500 hover:text-ink-800"}`}
                  >
                    {t === "worklog" ? "Work log" : t}
                  </button>
                ))}
              </div>

              {tab === "comments" && (
                <div className="space-y-5">
                  <div className="flex gap-3">
                    <Avatar name="Me" size={32} />
                    <div className="flex-1 space-y-2">
                      <RichTextEditor value={newComment} onChange={setNewComment} placeholder="Add a comment…" minHeight={60} />
                      {newComment && (
                        <div className="flex gap-2">
                          <button className="btn-primary px-3 py-1.5 text-xs" onClick={addComment}>Save</button>
                          <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setNewComment("")}>Cancel</button>
                        </div>
                      )}
                    </div>
                  </div>
                  {[...comments].reverse().map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <Avatar name={c.author?.name} size={32} />
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-semibold text-ink-900">{c.author?.name ?? "Someone"}</span>
                          <span className="ml-2 text-xs text-ink-400">{timeAgo(c.created_at)}</span>
                        </p>
                        <RichTextView html={c.body} className="mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === "history" && (
                <ol className="space-y-3">
                  {activity.map((a) => (
                    <li key={a.id} className="flex gap-3 text-sm">
                      <Avatar name={a.actor?.name} size={28} />
                      <div>
                        <p>
                          <span className="font-semibold text-ink-900">{a.actor?.name ?? "System"}</span>{" "}
                          <span className="text-ink-500">{a.field === "Created" ? "created the issue" : <>changed <b className="font-medium text-ink-700">{a.field}</b></>}</span>
                          <span className="ml-2 text-xs text-ink-400">{timeAgo(a.created_at)}</span>
                        </p>
                        {a.field !== "Created" && a.field !== "Description" && (
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded bg-ink-100 px-1.5 py-0.5 text-ink-500 line-through">{a.old_value || "None"}</span>
                            <span className="text-ink-400">→</span>
                            <span className="rounded bg-brand-50 px-1.5 py-0.5 font-medium text-brand-700">{a.new_value || "None"}</span>
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                  {activity.length === 0 && <p className="text-sm text-ink-400">No history yet.</p>}
                </ol>
              )}

              {tab === "worklog" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input className="form-input w-48 py-1.5" placeholder="e.g. 2h 30m" value={logText} onChange={(e) => setLogText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && logWork()} />
                    <button className="btn-primary px-3 py-1.5 text-xs" onClick={logWork}><Clock className="h-3.5 w-3.5" /> Log time</button>
                  </div>
                  {worklogs.map((w) => (
                    <div key={w.id} className="flex items-center gap-3 text-sm">
                      <Avatar name={w.author?.name} size={28} />
                      <span className="font-semibold text-ink-900">{w.author?.name}</span>
                      <span className="text-ink-500">logged <b className="text-ink-700">{formatMinutes(w.minutes)}</b></span>
                      <span className="ml-auto text-xs text-ink-400">{timeAgo(w.started_at)}</span>
                    </div>
                  ))}
                  {worklogs.length === 0 && <p className="text-sm text-ink-400">No work logged yet.</p>}
                </div>
              )}
            </section>
          </div>

          {/* details column */}
          <aside className="space-y-4 border-t border-ink-100 bg-ink-50/50 p-6 lg:border-l lg:border-t-0">
            <select
              value={issue.status.id}
              onChange={(e) => save({ status_id: Number(e.target.value) })}
              className={`w-full cursor-pointer rounded-xl border-0 px-3 py-2.5 text-sm font-semibold shadow-sm ${
                issue.status.category === "done" ? "bg-emerald-600 text-white" : issue.status.category === "in_progress" ? "bg-brand-600 text-white" : "bg-ink-200 text-ink-800"
              }`}
            >
              {meta.statuses.map((s) => <option key={s.id} value={s.id} className="bg-white text-ink-800">{s.name}</option>)}
            </select>

            <div className="card p-4">
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-400">Details</h4>
              <Field label="Assignee">
                <div className="flex items-center gap-2">
                  <Avatar name={issue.assignee?.name} src={issue.assignee?.avatar} size={24} />
                  <select className={selectCls} value={issue.assignee?.id ?? ""} onChange={(e) => save({ assignee_id: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">Unassigned</option>
                    {meta.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </Field>
              <Field label="Reporter">
                <div className="flex items-center gap-2 px-2">
                  <Avatar name={issue.reporter?.name} size={24} /> <span className="truncate">{issue.reporter?.name ?? "—"}</span>
                </div>
              </Field>
              <Field label="Type">
                <select className={selectCls} value={issue.issue_type} onChange={(e) => save({ issue_type: e.target.value as Issue["issue_type"] })}>
                  {Object.entries(ISSUE_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </Field>
              <Field label="Priority">
                <div className="flex items-center gap-1">
                  <PriorityIcon priority={issue.priority} />
                  <select className={selectCls} value={issue.priority} onChange={(e) => save({ priority: e.target.value as PriorityKey })}>
                    {(Object.keys(PRIORITIES) as PriorityKey[]).map((p) => <option key={p} value={p}>{PRIORITIES[p].label}</option>)}
                  </select>
                </div>
              </Field>
              {issue.issue_type !== "epic" && issue.issue_type !== "subtask" && (
                <Field label="Epic">
                  <select className={selectCls} value={issue.parent?.id ?? ""} onChange={(e) => save({ parent_id: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">None</option>
                    {meta.epics.map((ep) => <option key={ep.id} value={ep.id}>{ep.key} · {ep.summary}</option>)}
                  </select>
                </Field>
              )}
              {issue.issue_type !== "epic" && (
                <Field label="Sprint">
                  <select className={selectCls} value={issue.sprint ?? ""} onChange={(e) => save({ sprint_id: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">Backlog</option>
                    {meta.sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Story points">
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  defaultValue={issue.story_points ?? ""}
                  key={`sp-${issue.updated_at}`}
                  onBlur={(e) => {
                    const v = e.target.value === "" ? null : e.target.value;
                    if (String(v ?? "") !== String(issue.story_points ?? "")) save({ story_points: v });
                  }}
                  className={`${selectCls} cursor-text`}
                  placeholder="None"
                />
              </Field>
              <Field label="Labels">
                <div className="flex flex-wrap gap-1 px-2">
                  {issue.labels.map((l) => (
                    <button key={l.id} onClick={() => save({ label_ids: issue.labels.filter((x) => x.id !== l.id).map((x) => x.id) })} title="Remove">
                      <LabelChip name={l.name} color={l.color} />
                    </button>
                  ))}
                  <select
                    className="rounded border border-dashed border-ink-300 bg-transparent px-1 text-[11px] text-ink-500"
                    value=""
                    onChange={(e) => e.target.value && save({ label_ids: [...issue.labels.map((x) => x.id), Number(e.target.value)] })}
                  >
                    <option value="">+ Add</option>
                    {meta.labels.filter((l) => !issue.labels.some((x) => x.id === l.id)).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
              </Field>
              {meta.versions.length > 0 && (
                <Field label="Fix version">
                  <select
                    className={selectCls}
                    value={issue.fix_versions[0]?.id ?? ""}
                    onChange={(e) => save({ fix_version_ids: e.target.value ? [Number(e.target.value)] : [] })}
                  >
                    <option value="">None</option>
                    {meta.versions.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </Field>
              )}
              {meta.components.length > 0 && (
                <Field label="Component">
                  <select
                    className={selectCls}
                    value={issue.components[0]?.id ?? ""}
                    onChange={(e) => save({ component_ids: e.target.value ? [Number(e.target.value)] : [] })}
                  >
                    <option value="">None</option>
                    {meta.components.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Start date">
                <input type="date" className={selectCls} value={issue.start_date ?? ""} onChange={(e) => save({ start_date: e.target.value || null })} />
              </Field>
              <Field label="Due date">
                <input type="date" className={selectCls} value={issue.due_date ?? ""} onChange={(e) => save({ due_date: e.target.value || null })} />
              </Field>
            </div>

            <div className="card p-4">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Time tracking</h4>
              <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${issue.original_estimate ? Math.min(100, (issue.time_spent / issue.original_estimate) * 100) : issue.time_spent ? 100 : 0}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-xs text-ink-500">
                <span>{formatMinutes(issue.time_spent)} logged</span>
                <span>
                  Estimate:{" "}
                  <input
                    key={`est-${issue.updated_at}`}
                    defaultValue={issue.original_estimate ? formatMinutes(issue.original_estimate) : ""}
                    placeholder="e.g. 1d"
                    className="w-16 rounded border border-transparent bg-transparent px-1 text-right hover:border-ink-200"
                    onBlur={(e) => {
                      const m = parseDuration(e.target.value);
                      if ((m || null) !== issue.original_estimate) save({ original_estimate: m || null });
                    }}
                  />
                </span>
              </div>
            </div>

            <p className="px-1 text-xs leading-relaxed text-ink-400">
              Created {new Date(issue.created_at).toLocaleString()}
              <br />
              Updated {timeAgo(issue.updated_at)}
              {issue.resolved_at && (
                <>
                  <br />
                  Resolved {new Date(issue.resolved_at).toLocaleString()}
                </>
              )}
            </p>
          </aside>
        </div>
      )}
    </div>
  );

  // navigating to related issues keeps the panel open on the new key
  function setIssueFromLink(key: string) {
    const url = new URL(window.location.href);
    if (inline) {
      window.location.assign(`/work/projects/${issue?.project}/issues/${key}`);
      return;
    }
    url.searchParams.set("selectedIssue", key);
    window.history.pushState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  if (inline) return body;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink-900/30 backdrop-blur-[1px]" onMouseDown={onClose}>
      <div className="h-full w-full max-w-5xl animate-fade-in-up shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        {body}
      </div>
    </div>
  );
};

export const CreateButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button className="btn-primary" onClick={onClick}>
    <Plus className="h-4 w-4" /> Create
  </button>
);

export default IssueDetailPanel;
