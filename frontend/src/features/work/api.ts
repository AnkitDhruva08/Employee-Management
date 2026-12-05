import { http, Query } from "@/shared/api/http";
import type {
  Activity,
  Attachment,
  BacklogData,
  BoardData,
  Comment,
  Issue,
  IssueBrief,
  IssueFilters,
  IssueWrite,
  Label,
  MyWork,
  Person,
  Project,
  ProjectMeta,
  ProjectSummary,
  Sprint,
  Version,
  WorkflowStatus,
  WorkLog,
} from "./types";

const filtersToQuery = (f: IssueFilters = {}): Query => ({
  q: f.q,
  assignee: f.assignee,
  type: f.type,
  priority: f.priority,
  label: f.label,
  epic: f.epic,
  mine: f.mine ? 1 : undefined,
});

export const workApi = {
  // projects
  projects: () => http<Project[]>("/work/projects/"),
  people: () => http<Person[]>("/work/projects/people/"),
  project: (id: number | string) => http<Project>(`/work/projects/${id}/`),
  createProject: (body: Partial<Project> & { name: string; lead_id?: number | null; member_ids?: number[] }) =>
    http<Project>("/work/projects/", { method: "POST", body }),
  updateProject: (id: number, body: Record<string, unknown>) =>
    http<Project>(`/work/projects/${id}/`, { method: "PATCH", body }),
  archiveProject: (id: number) => http<void>(`/work/projects/${id}/`, { method: "DELETE" }),
  board: (id: number | string, f?: IssueFilters) => http<BoardData>(`/work/projects/${id}/board/`, { query: filtersToQuery(f) }),
  backlog: (id: number | string, f?: IssueFilters) => http<BacklogData>(`/work/projects/${id}/backlog/`, { query: filtersToQuery(f) }),
  summary: (id: number | string) => http<ProjectSummary>(`/work/projects/${id}/summary/`),
  meta: (id: number | string) => http<ProjectMeta>(`/work/projects/${id}/meta/`),
  addStatus: (id: number, body: Pick<WorkflowStatus, "name" | "category">) =>
    http<WorkflowStatus>(`/work/projects/${id}/statuses/`, { method: "POST", body }),
  updateStatus: (statusId: number, body: Partial<WorkflowStatus>) =>
    http<WorkflowStatus>(`/work/statuses/${statusId}/`, { method: "PATCH", body }),
  deleteStatus: (statusId: number) => http<void>(`/work/statuses/${statusId}/`, { method: "DELETE" }),
  reorderStatuses: (ids: number[]) => http<void>("/work/statuses/reorder/", { method: "POST", body: { ids } }),
  addLabel: (id: number, body: Pick<Label, "name" | "color">) =>
    http<Label>(`/work/projects/${id}/labels/`, { method: "POST", body }),
  versions: (id: number) => http<Version[]>(`/work/projects/${id}/versions/`),
  addVersion: (id: number, body: Partial<Version>) => http<Version>(`/work/projects/${id}/versions/`, { method: "POST", body }),
  updateVersion: (versionId: number, body: Partial<Version>) =>
    http<Version>(`/work/versions/${versionId}/`, { method: "PATCH", body }),

  // issues
  issues: (projectId: number | string, f: IssueFilters & { ordering?: string; category?: string } = {}) =>
    http<{ count: number; results: IssueBrief[] }>("/work/issues/", {
      query: { project: projectId, ordering: f.ordering, category: f.category, ...filtersToQuery(f) },
    }),
  issue: (key: string) => http<Issue>(`/work/issues/${key}/`),
  createIssue: (body: IssueWrite) => http<Issue>("/work/issues/", { method: "POST", body }),
  updateIssue: (key: string, body: IssueWrite) => http<Issue>(`/work/issues/${key}/`, { method: "PATCH", body }),
  deleteIssue: (key: string) => http<void>(`/work/issues/${key}/`, { method: "DELETE" }),
  moveIssue: (key: string, body: { status_id?: number; sprint_id?: number | "backlog" | null; before_id?: number; after_id?: number }) =>
    http<IssueBrief>(`/work/issues/${key}/move/`, { method: "POST", body }),
  comments: (key: string) => http<Comment[]>(`/work/issues/${key}/comments/`),
  addComment: (key: string, body: string) => http<Comment>(`/work/issues/${key}/comments/`, { method: "POST", body: { body } }),
  editComment: (key: string, id: number, body: string) =>
    http<Comment>(`/work/issues/${key}/comments/${id}/`, { method: "PATCH", body: { body } }),
  deleteComment: (key: string, id: number) => http<void>(`/work/issues/${key}/comments/${id}/`, { method: "DELETE" }),
  activity: (key: string) => http<Activity[]>(`/work/issues/${key}/activity/`),
  worklogs: (key: string) => http<WorkLog[]>(`/work/issues/${key}/worklogs/`),
  logWork: (key: string, minutes: number, comment: string) =>
    http<WorkLog>(`/work/issues/${key}/worklogs/`, { method: "POST", body: { minutes, comment } }),
  watch: (key: string, on: boolean) =>
    http<{ watching: boolean; watcher_count: number }>(`/work/issues/${key}/watch/`, { method: on ? "POST" : "DELETE" }),
  link: (key: string, target_key: string, link_type: string) =>
    http<void>(`/work/issues/${key}/links/`, { method: "POST", body: { target_key, link_type } }),
  unlink: (key: string, linkId: number) => http<void>(`/work/issues/${key}/links/${linkId}/`, { method: "DELETE" }),
  attachments: (key: string) => http<Attachment[]>(`/work/issues/${key}/attachments/`),
  upload: (key: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return http<Attachment>(`/work/issues/${key}/attachments/`, { method: "POST", body: fd });
  },

  // sprints
  createSprint: (project: number, name = "") => http<Sprint>("/work/sprints/", { method: "POST", body: { project, name } }),
  updateSprint: (id: number, body: Partial<Sprint>) => http<Sprint>(`/work/sprints/${id}/`, { method: "PATCH", body }),
  deleteSprint: (id: number) => http<void>(`/work/sprints/${id}/`, { method: "DELETE" }),
  startSprint: (id: number, body: { goal?: string; start_date?: string; end_date?: string }) =>
    http<Sprint>(`/work/sprints/${id}/start/`, { method: "POST", body }),
  completeSprint: (id: number, move_to?: number | null) =>
    http<{ completed: number; moved: number }>(`/work/sprints/${id}/complete/`, { method: "POST", body: { move_to } }),

  myWork: () => http<MyWork>("/work/my-work/"),
};
