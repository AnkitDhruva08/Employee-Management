export type StatusCategory = "todo" | "in_progress" | "done";
export type IssueTypeKey = "epic" | "story" | "task" | "bug" | "subtask";
export type PriorityKey = "highest" | "high" | "medium" | "low" | "lowest";
export type ProjectType = "scrum" | "kanban";
export type SprintState = "future" | "active" | "closed";

export interface Person {
  id: number;
  name: string;
  designation?: string;
  company_email?: string;
  avatar?: string | null;
}

export interface UserRef {
  id: number;
  name: string;
  email: string;
}

export interface WorkflowStatus {
  id: number;
  name: string;
  category: StatusCategory;
  position: number;
}

export interface Label {
  id: number;
  name: string;
  color: string;
}

export interface Component {
  id: number;
  name: string;
  description?: string;
  lead?: number | null;
}

export interface Version {
  id: number;
  name: string;
  description?: string;
  start_date?: string | null;
  release_date?: string | null;
  released: boolean;
  issue_count?: number;
  done_count?: number;
}

export interface Sprint {
  id: number;
  project: number;
  name: string;
  goal: string;
  state: SprintState;
  start_date: string | null;
  end_date: string | null;
  completed_at: string | null;
  position: number;
  issue_count: number;
  points: { total: number; done: number };
}

export interface IssueRef {
  id: number;
  key: string;
  summary: string;
  issue_type: IssueTypeKey;
}

export interface IssueBrief {
  id: number;
  key: string;
  project: number;
  issue_type: IssueTypeKey;
  summary: string;
  status: WorkflowStatus;
  priority: PriorityKey;
  assignee: Person | null;
  story_points: string | number | null;
  sprint: number | null;
  parent: IssueRef | null;
  labels: Label[];
  due_date: string | null;
  rank: number;
  subtask_count: number;
  subtask_done: number;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface IssueLinkView {
  id: number;
  type: "blocks" | "relates" | "duplicates" | "clones";
  direction: "outward" | "inward";
  issue: { id: number; key: string; summary: string; status: string; category: StatusCategory };
}

export interface Issue extends IssueBrief {
  description: string;
  reporter: UserRef | null;
  components: Component[];
  fix_versions: Version[];
  children: IssueBrief[];
  links: IssueLinkView[];
  original_estimate: number | null;
  time_spent: number;
  start_date: string | null;
  watcher_count: number;
  is_watching: boolean;
}

export interface IssueWrite {
  project?: number;
  summary?: string;
  description?: string;
  issue_type?: IssueTypeKey;
  priority?: PriorityKey;
  status_id?: number;
  assignee_id?: number | null;
  parent_id?: number | null;
  sprint_id?: number | null;
  story_points?: number | string | null;
  original_estimate?: number | null;
  due_date?: string | null;
  start_date?: string | null;
  label_ids?: number[];
  component_ids?: number[];
  fix_version_ids?: number[];
}

export interface Project {
  id: number;
  key: string;
  name: string;
  description: string;
  project_type: ProjectType;
  status: string;
  start_date: string;
  end_date: string;
  client_name: string;
  lead: Person | null;
  members: Person[];
  statuses: WorkflowStatus[];
  issue_stats: { total: number; done: number; in_progress: number };
  created_at: string;
  updated_at: string;
}

export interface ProjectMeta {
  statuses: WorkflowStatus[];
  sprints: Sprint[];
  labels: Label[];
  components: Component[];
  versions: Version[];
  epics: IssueBrief[];
  members: Person[];
  issue_types: { value: IssueTypeKey; label: string }[];
  priorities: { value: PriorityKey; label: string }[];
}

export interface BoardColumn extends WorkflowStatus {
  issues: IssueBrief[];
}

export interface BoardData {
  project: { id: number; key: string; name: string; type: ProjectType };
  sprint: Sprint | null;
  columns: BoardColumn[];
}

export interface BacklogData {
  sprints: (Sprint & { issues: IssueBrief[] })[];
  backlog: IssueBrief[];
  epics: IssueBrief[];
}

export interface Activity {
  id: number;
  field: string;
  old_value: string;
  new_value: string;
  actor: UserRef | null;
  created_at: string;
}

export interface Comment {
  id: number;
  body: string;
  author: UserRef | null;
  created_at: string;
  updated_at: string;
}

export interface WorkLog {
  id: number;
  minutes: number;
  comment: string;
  started_at: string;
  author: UserRef | null;
  created_at: string;
}

export interface Attachment {
  id: number;
  file: string;
  name: string;
  created_at: string;
}

export interface ProjectSummary {
  totals: { total: number; done: number; in_progress: number; todo: number; overdue: number };
  recent: { created: number; updated: number; completed: number; due_soon: number };
  by_status: { status__name: string; status__category: StatusCategory; count: number }[];
  by_type: { issue_type: IssueTypeKey; count: number }[];
  by_priority: { priority: PriorityKey; count: number }[];
  by_assignee: { assignee: number | null; name: string; count: number }[];
  epics: { id: number; key: string; summary: string; total: number; done: number }[];
  activity: (Activity & { issue_key?: string })[];
}

export interface MyWork {
  assigned: IssueBrief[];
  recent: IssueBrief[];
  watching: IssueBrief[];
  stats: { assigned_open: number; due_this_week: number; done_this_week: number; story_points_open: number };
  projects: Project[];
}

export interface IssueFilters {
  q?: string;
  assignee?: (number | "unassigned")[];
  type?: IssueTypeKey[];
  priority?: PriorityKey[];
  label?: number[];
  epic?: number[];
  mine?: boolean;
}
