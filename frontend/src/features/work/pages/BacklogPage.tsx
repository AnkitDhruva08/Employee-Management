import React, { useCallback, useEffect, useState } from "react";
import { DragDropContext, Draggable, Droppable, DropResult } from "@hello-pangea/dnd";
import { ChevronDown, ChevronRight, MoreHorizontal, Play, Plus, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import Modal from "@/shared/components/ui/Modal";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import { useProject, useSelectedIssue } from "../ProjectContext";
import type { BacklogData, IssueBrief, IssueFilters, IssueTypeKey, Sprint } from "../types";
import FilterBar from "../components/FilterBar";
import { IssueRow } from "../components/IssueCard";
import { IssueTypeIcon } from "../components/icons";
import CompleteSprintModal from "../components/CompleteSprintModal";

type SprintWithIssues = Sprint & { issues: IssueBrief[] };

const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "");
const pts = (issues: IssueBrief[], cat?: string) =>
  issues.filter((i) => !cat || i.status.category === cat).reduce((n, i) => n + Number(i.story_points || 0), 0);

/** Inline "+ Create issue" row, like Jira's backlog. */
const InlineCreate: React.FC<{ onCreate: (summary: string, type: IssueTypeKey) => Promise<void> }> = ({ onCreate }) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [type, setType] = useState<IssueTypeKey>("story");
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium text-ink-500 hover:bg-ink-50 hover:text-ink-800">
        <Plus className="h-4 w-4" /> Create issue
      </button>
    );
  const submit = async () => {
    if (!text.trim()) return;
    await onCreate(text.trim(), type);
    setText("");
  };
  return (
    <div className="flex items-center gap-2 border-t border-brand-200 bg-brand-50/40 p-2">
      <select className="form-input w-28 py-1.5 text-xs" value={type} onChange={(e) => setType(e.target.value as IssueTypeKey)}>
        <option value="story">Story</option>
        <option value="task">Task</option>
        <option value="bug">Bug</option>
      </select>
      <IssueTypeIcon type={type} />
      <input
        autoFocus
        className="form-input py-1.5"
        placeholder="What needs to be done?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") setOpen(false);
        }}
        onBlur={() => !text && setOpen(false)}
      />
      <button className="btn-primary px-3 py-1.5 text-xs" onMouseDown={(e) => e.preventDefault()} onClick={submit}>Create</button>
    </div>
  );
};

const BacklogPage: React.FC = () => {
  const { project, meta, version, bump, reloadMeta } = useProject();
  const { open } = useSelectedIssue();
  const [data, setData] = useState<BacklogData | null>(null);
  const [filters, setFilters] = useState<IssueFilters>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [starting, setStarting] = useState<SprintWithIssues | null>(null);
  const [editing, setEditing] = useState<SprintWithIssues | null>(null);
  const [completing, setCompleting] = useState<SprintWithIssues | null>(null);
  const [menu, setMenu] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await workApi.backlog(project.id, filters));
    } catch (e) {
      toast.error("Could not load backlog", (e as Error).message);
    }
  }, [project.id, filters]);

  useEffect(() => {
    load();
  }, [load, version]);

  const listFor = (id: string): IssueBrief[] =>
    !data ? [] : id === "backlog" ? data.backlog : data.sprints.find((s) => String(s.id) === id)?.issues ?? [];

  const onDragEnd = async ({ source, destination, draggableId }: DropResult) => {
    if (!data || !destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const issueId = Number(draggableId);
    const moving = listFor(source.droppableId)[source.index];
    const dest = listFor(destination.droppableId).filter((i) => i.id !== issueId);
    const before = dest[destination.index - 1];
    const after = dest[destination.index];
    const sprintId = destination.droppableId === "backlog" ? null : Number(destination.droppableId);

    // optimistic
    const nextDest = [...dest];
    nextDest.splice(destination.index, 0, { ...moving, sprint: sprintId });
    const strip = (l: IssueBrief[]) => l.filter((i) => i.id !== issueId);
    setData({
      ...data,
      backlog: destination.droppableId === "backlog" ? nextDest : strip(data.backlog),
      sprints: data.sprints.map((s) => ({ ...s, issues: String(s.id) === destination.droppableId ? nextDest : strip(s.issues) })),
    });

    try {
      await workApi.moveIssue(moving.key, { sprint_id: sprintId ?? "backlog", before_id: before?.id, after_id: after?.id });
      if (source.droppableId !== destination.droppableId) {
        reloadMeta();
        load();
      }
    } catch (e) {
      toast.error("Move failed", (e as Error).message);
      load();
    }
  };

  const createIn = (sprintId: number | null) => async (summary: string, issue_type: IssueTypeKey) => {
    try {
      await workApi.createIssue({ project: project.id, summary, issue_type, sprint_id: sprintId });
      load();
    } catch (e) {
      toast.error("Could not create issue", (e as Error).message);
    }
  };

  const createSprint = async () => {
    await workApi.createSprint(project.id);
    reloadMeta();
    load();
  };

  const deleteSprint = async (s: SprintWithIssues) => {
    if (!window.confirm(`Delete ${s.name}? Its issues will move to the backlog.`)) return;
    await workApi.deleteSprint(s.id);
    reloadMeta();
    load();
  };

  if (!data) return <div className="space-y-4">{[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-ink-100" />)}</div>;

  const hasActive = data.sprints.some((s) => s.state === "active");

  const section = (
    id: string,
    header: React.ReactNode,
    issues: IssueBrief[],
    actions: React.ReactNode,
    sprintId: number | null,
  ) => (
    <div key={id} className="card overflow-visible">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <button onClick={() => setCollapsed((c) => ({ ...c, [id]: !c[id] }))} className="text-ink-400 hover:text-ink-700">
          {collapsed[id] ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1">{header}</div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-ink-200 px-2 py-0.5 text-ink-700" title="To do points">{pts(issues, "todo")}</span>
          <span className="rounded-full bg-brand-100 px-2 py-0.5 text-brand-800" title="In progress points">{pts(issues, "in_progress")}</span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800" title="Done points">{pts(issues, "done")}</span>
        </div>
        {actions}
      </div>
      {!collapsed[id] && (
        <Droppable droppableId={id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`mx-3 mb-1 min-h-[44px] rounded-xl border ${snapshot.isDraggingOver ? "border-brand-300 bg-brand-50/50" : issues.length ? "border-ink-200" : "border-dashed border-ink-300"}`}
            >
              {issues.length === 0 && !snapshot.isDraggingOver && (
                <p className="px-4 py-3 text-center text-xs text-ink-400">
                  {sprintId ? "Plan this sprint by dragging issues here from the backlog." : "Your backlog is empty."}
                </p>
              )}
              {issues.map((issue, idx) => (
                <Draggable key={issue.id} draggableId={String(issue.id)} index={idx}>
                  {(p, s) => (
                    <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                      <IssueRow issue={issue} onOpen={open} dragging={s.isDragging} />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      )}
      {!collapsed[id] && <div className="px-1 pb-2"><InlineCreate onCreate={createIn(sprintId)} /></div>}
    </div>
  );

  return (
    <div>
      <FilterBar meta={meta} value={filters} onChange={setFilters} />
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="space-y-4">
          {data.sprints.map((s) =>
            section(
              String(s.id),
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-ink-900">{s.name}</span>
                  {s.start_date && <span className="text-xs text-ink-500">{fmt(s.start_date)} – {fmt(s.end_date)}</span>}
                  <span className="text-xs text-ink-400">({s.issues.length} issue{s.issues.length === 1 ? "" : "s"})</span>
                  {s.state === "active" && <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-700">Active</span>}
                </p>
                {s.goal && <p className="mt-0.5 truncate text-xs text-ink-500">{s.goal}</p>}
              </div>,
              s.issues,
              <div className="relative flex items-center gap-1">
                {s.state === "active" ? (
                  <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setCompleting(s)}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Complete sprint
                  </button>
                ) : (
                  <button
                    className="btn-secondary px-3 py-1.5 text-xs"
                    disabled={hasActive || s.issues.length === 0}
                    title={hasActive ? "Complete the active sprint first" : s.issues.length === 0 ? "Add issues to start the sprint" : ""}
                    onClick={() => setStarting(s)}
                  >
                    <Play className="h-3.5 w-3.5" /> Start sprint
                  </button>
                )}
                <button className="btn-ghost px-2 py-1.5" onClick={() => setMenu(menu === s.id ? null : s.id)}>
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {menu === s.id && (
                  <div className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-xl border border-ink-200 bg-white py-1 text-sm shadow-lg" onMouseLeave={() => setMenu(null)}>
                    <button className="flex w-full items-center gap-2 px-3 py-2 hover:bg-ink-50" onClick={() => { setEditing(s); setMenu(null); }}>
                      <Pencil className="h-4 w-4" /> Edit sprint
                    </button>
                    {s.state !== "active" && (
                      <button className="flex w-full items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50" onClick={() => { setMenu(null); deleteSprint(s); }}>
                        <Trash2 className="h-4 w-4" /> Delete sprint
                      </button>
                    )}
                  </div>
                )}
              </div>,
              s.id,
            ),
          )}

          {section(
            "backlog",
            <p className="text-sm">
              <span className="font-semibold text-ink-900">Backlog</span>
              <span className="ml-2 text-xs text-ink-400">({data.backlog.length} issue{data.backlog.length === 1 ? "" : "s"})</span>
            </p>,
            data.backlog,
            <button className="btn-secondary px-3 py-1.5 text-xs" onClick={createSprint}>Create sprint</button>,
            null,
          )}
        </div>
      </DragDropContext>

      {(starting || editing) && (
        <SprintForm
          sprint={(starting || editing)!}
          mode={starting ? "start" : "edit"}
          onClose={() => { setStarting(null); setEditing(null); }}
          onSaved={() => {
            setStarting(null);
            setEditing(null);
            reloadMeta();
            bump();
          }}
        />
      )}
      {completing && (
        <CompleteSprintModal
          sprint={completing}
          sprints={meta.sprints}
          openCount={completing.issues.filter((i) => i.status.category !== "done").length}
          doneCount={completing.issues.filter((i) => i.status.category === "done").length}
          onClose={() => setCompleting(null)}
          onDone={() => {
            setCompleting(null);
            reloadMeta();
            bump();
          }}
        />
      )}
    </div>
  );
};

const addDays = (iso: string, n: number) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

const SprintForm: React.FC<{ sprint: Sprint; mode: "start" | "edit"; onClose: () => void; onSaved: () => void }> = ({ sprint, mode, onClose, onSaved }) => {
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState(sprint.name);
  const [goal, setGoal] = useState(sprint.goal);
  const [start, setStart] = useState(sprint.start_date ?? today);
  const [end, setEnd] = useState(sprint.end_date ?? addDays(sprint.start_date ?? today, 14));
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await workApi.updateSprint(sprint.id, { name, goal, start_date: start, end_date: end });
      if (mode === "start") {
        await workApi.startSprint(sprint.id, { goal, start_date: start, end_date: end });
        toast.success(`${name} started`, "Your board is ready.");
      }
      onSaved();
    } catch (e) {
      toast.error("Could not save sprint", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={mode === "start" ? `Start ${sprint.name}` : `Edit ${sprint.name}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={busy || !name.trim()}>{mode === "start" ? "Start" : "Update"}</button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="block">
          <span className="form-label">Sprint name</span>
          <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="form-label">Duration</span>
            <select className="form-input" onChange={(e) => e.target.value && setEnd(addDays(start, Number(e.target.value)))} defaultValue="">
              <option value="">Custom</option>
              <option value="7">1 week</option>
              <option value="14">2 weeks</option>
              <option value="21">3 weeks</option>
              <option value="28">4 weeks</option>
            </select>
          </label>
          <label className="block">
            <span className="form-label">Start date</span>
            <input type="date" className="form-input" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="block">
            <span className="form-label">End date</span>
            <input type="date" className="form-input" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <label className="block">
          <span className="form-label">Sprint goal</span>
          <textarea className="form-input" rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="What should this sprint achieve?" />
        </label>
      </div>
    </Modal>
  );
};

export default BacklogPage;
