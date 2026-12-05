import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable, DropResult } from "@hello-pangea/dnd";
import { Link } from "react-router-dom";
import { CalendarDays, CheckCircle2, Rows3 } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import { useProject, useSelectedIssue } from "../ProjectContext";
import type { BoardColumn, BoardData, IssueBrief, IssueFilters } from "../types";
import FilterBar from "../components/FilterBar";
import { IssueCard } from "../components/IssueCard";
import CompleteSprintModal from "../components/CompleteSprintModal";

type GroupBy = "none" | "assignee" | "epic";

const daysLeft = (end?: string | null) => (end ? Math.ceil((new Date(end).getTime() - Date.now()) / 86_400_000) : null);

const columnTone: Record<string, string> = {
  todo: "bg-ink-400",
  in_progress: "bg-brand-500",
  done: "bg-emerald-500",
};

const BoardPage: React.FC = () => {
  const { project, meta, version, bump, reloadMeta } = useProject();
  const { open } = useSelectedIssue();
  const [data, setData] = useState<BoardData | null>(null);
  const [filters, setFilters] = useState<IssueFilters>({});
  const [groupBy, setGroupBy] = useState<GroupBy>("none");
  const [completing, setCompleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await workApi.board(project.id, filters));
    } catch (e) {
      toast.error("Could not load board", (e as Error).message);
    }
  }, [project.id, filters]);

  useEffect(() => {
    load();
  }, [load, version]);

  // swimlanes ------------------------------------------------------------------
  const lanes = useMemo(() => {
    if (!data) return [];
    const all = data.columns.flatMap((c) => c.issues);
    if (groupBy === "none") return [{ id: "all", title: null as string | null, filter: (_: IssueBrief) => true }];
    const seen = new Map<string, string>();
    all.forEach((i) => {
      if (groupBy === "assignee") seen.set(String(i.assignee?.id ?? "none"), i.assignee?.name ?? "Unassigned");
      else seen.set(String(i.parent?.issue_type === "epic" ? i.parent.id : "none"), i.parent?.issue_type === "epic" ? `${i.parent.key} · ${i.parent.summary}` : "No epic");
    });
    return [...seen.entries()]
      .sort((a, b) => (a[0] === "none" ? 1 : b[0] === "none" ? -1 : a[1].localeCompare(b[1])))
      .map(([id, title]) => ({
        id,
        title,
        filter: (i: IssueBrief) =>
          groupBy === "assignee"
            ? String(i.assignee?.id ?? "none") === id
            : String(i.parent?.issue_type === "epic" ? i.parent.id : "none") === id,
      }));
  }, [data, groupBy]);

  // drag & drop ----------------------------------------------------------------
  const onDragEnd = async ({ source, destination, draggableId }: DropResult) => {
    if (!data || !destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const [, destStatus] = destination.droppableId.split(":");
    const [laneId] = destination.droppableId.split(":");
    const lane = lanes.find((l) => l.id === laneId)!;
    const issueId = Number(draggableId);
    const moving = data.columns.flatMap((c) => c.issues).find((i) => i.id === issueId)!;

    // optimistic update
    const target = data.columns.find((c) => String(c.id) === destStatus)!;
    const destList = target.issues.filter((i) => lane.filter(i) && i.id !== issueId);
    const before = destList[destination.index - 1];
    const after = destList[destination.index];
    const next: BoardColumn[] = data.columns.map((c) => ({ ...c, issues: c.issues.filter((i) => i.id !== issueId) }));
    const col = next.find((c) => c.id === target.id)!;
    const insertAt = after ? col.issues.findIndex((i) => i.id === after.id) : col.issues.length;
    col.issues.splice(insertAt < 0 ? col.issues.length : insertAt, 0, { ...moving, status: { ...target, position: target.position } });
    setData({ ...data, columns: next });

    try {
      await workApi.moveIssue(moving.key, { status_id: target.id, before_id: before?.id, after_id: after?.id });
      if (moving.status.id !== target.id) bump();
    } catch (e) {
      toast.error("Move failed", (e as Error).message);
      load();
    }
  };

  if (!data) {
    return (
      <div className="flex gap-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-96 w-72 animate-pulse rounded-2xl bg-ink-100" />)}
      </div>
    );
  }

  const sprint = data.sprint;
  const noSprint = project.project_type === "scrum" && !sprint;
  const left = daysLeft(sprint?.end_date);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink-900">{sprint ? sprint.name : project.project_type === "kanban" ? "Kanban board" : "Board"}</h3>
          {sprint && (
            <p className="mt-0.5 flex items-center gap-3 text-xs text-ink-500">
              {sprint.goal && <span className="max-w-md truncate">🎯 {sprint.goal}</span>}
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {left !== null && (left >= 0 ? `${left} day${left === 1 ? "" : "s"} remaining` : `${-left} days overdue`)}
              </span>
              <span>
                {sprint.points.done}/{sprint.points.total} pts done
              </span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-ink-500">Group by</label>
          <select className="form-input w-auto py-1.5 text-xs" value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)}>
            <option value="none">None</option>
            <option value="assignee">Assignee</option>
            <option value="epic">Epic</option>
          </select>
          {sprint && (
            <button className="btn-secondary py-1.5 text-xs" onClick={() => setCompleting(true)}>
              <CheckCircle2 className="h-4 w-4" /> Complete sprint
            </button>
          )}
        </div>
      </div>

      <FilterBar meta={meta} value={filters} onChange={setFilters} />

      {noSprint ? (
        <div className="card mx-auto max-w-xl p-10 text-center">
          <Rows3 className="mx-auto h-10 w-10 text-ink-300" />
          <h3 className="mt-4 text-lg font-semibold text-ink-900">No active sprint</h3>
          <p className="mt-1 text-sm text-ink-500">Plan a sprint in the backlog and start it to see its issues on the board.</p>
          <Link to="../backlog" className="btn-primary mt-6">Go to backlog</Link>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="space-y-6 overflow-x-auto pb-4">
            {lanes.map((lane) => (
              <div key={lane.id}>
                {lane.title && (
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-700">
                    {lane.title}
                    <span className="rounded-full bg-ink-100 px-2 text-xs text-ink-500">
                      {data.columns.reduce((n, c) => n + c.issues.filter(lane.filter).length, 0)}
                    </span>
                  </h4>
                )}
                <div className="flex gap-4">
                  {data.columns.map((col) => {
                    const items = col.issues.filter(lane.filter);
                    return (
                      <div key={col.id} className="flex w-72 shrink-0 flex-col rounded-2xl bg-ink-100/80">
                        {(lane.id === lanes[0].id) && (
                          <div className="flex items-center gap-2 px-3 pb-2 pt-3">
                            <span className={`h-2 w-2 rounded-full ${columnTone[col.category]}`} />
                            <span className="text-xs font-bold uppercase tracking-wide text-ink-600">{col.name}</span>
                            <span className="text-xs font-semibold text-ink-400">{col.issues.length}</span>
                            {col.category === "done" && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-500" />}
                          </div>
                        )}
                        <Droppable droppableId={`${lane.id}:${col.id}`}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`min-h-[120px] flex-1 space-y-2 rounded-2xl p-2 transition ${snapshot.isDraggingOver ? "bg-brand-50 ring-2 ring-inset ring-brand-200" : ""}`}
                            >
                              {items.map((issue, idx) => (
                                <Draggable key={issue.id} draggableId={String(issue.id)} index={idx}>
                                  {(p, s) => (
                                    <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                                      <IssueCard issue={issue} onOpen={open} dragging={s.isDragging} />
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      {completing && sprint && (
        <CompleteSprintModal
          sprint={sprint}
          sprints={meta.sprints}
          openCount={data.columns.filter((c) => c.category !== "done").reduce((n, c) => n + c.issues.length, 0)}
          doneCount={data.columns.filter((c) => c.category === "done").reduce((n, c) => n + c.issues.length, 0)}
          onClose={() => setCompleting(false)}
          onDone={() => {
            setCompleting(false);
            reloadMeta();
            bump();
          }}
        />
      )}
    </div>
  );
};

export default BoardPage;
