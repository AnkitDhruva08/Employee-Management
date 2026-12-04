import React, { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { BarChart3, Columns3, FolderKanban, List, Plus, Rocket, Settings, Rows3 } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { workApi } from "../api";
import type { Project, ProjectMeta } from "../types";
import type { ProjectOutletContext } from "../ProjectContext";
import CreateIssueModal from "./CreateIssueModal";
import IssueDetailPanel from "./IssueDetailPanel";
import { useSelectedIssue } from "../ProjectContext";

// On-brand avatar gradients (cobalt / aqua family + violet), picked deterministically from the key.
const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #2f44f2, #0eaeb3)",
  "linear-gradient(135deg, #2534d6, #6a82ff)",
  "linear-gradient(135deg, #0b8b92, #27cacd)",
  "linear-gradient(135deg, #171b2b, #2f44f2)",
  "linear-gradient(135deg, #6d28d9, #2f44f2)",
  "linear-gradient(135deg, #0eaeb3, #4560ff)",
];

export const ProjectAvatar: React.FC<{ project: Pick<Project, "key" | "name">; size?: number }> = ({ project, size = 40 }) => {
  const idx = project.key.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_GRADIENTS.length;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm ring-1 ring-inset ring-white/20"
      style={{ width: size, height: size, fontSize: size * 0.34, background: AVATAR_GRADIENTS[idx] }}
    >
      {project.key.slice(0, 3)}
    </span>
  );
};

const ProjectLayout: React.FC = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [meta, setMeta] = useState<ProjectMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [creating, setCreating] = useState(false);
  const { selected, close } = useSelectedIssue();

  const reloadProject = useCallback(async () => {
    setProject(await workApi.project(projectId!));
  }, [projectId]);
  const reloadMeta = useCallback(async () => {
    setMeta(await workApi.meta(projectId!));
  }, [projectId]);

  useEffect(() => {
    setProject(null);
    setMeta(null);
    Promise.all([reloadProject(), reloadMeta()]).catch((e: Error) => setError(e.message));
  }, [reloadProject, reloadMeta]);

  const bump = useCallback(() => setVersion((v) => v + 1), []);

  if (error) {
    return (
      <AppShell title="Project">
        <div className="card mx-auto max-w-lg p-10 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-ink-300" />
          <h2 className="mt-4 text-lg font-semibold text-ink-900">Project unavailable</h2>
          <p className="mt-1 text-sm text-ink-500">{error}</p>
          <button className="btn-primary mt-6" onClick={() => navigate("/work/projects")}>Back to projects</button>
        </div>
      </AppShell>
    );
  }

  const tabs = [
    { to: "summary", label: "Summary", icon: BarChart3 },
    ...(project?.project_type !== "kanban" ? [{ to: "backlog", label: "Backlog", icon: Rows3 }] : []),
    { to: "board", label: "Board", icon: Columns3 },
    { to: "list", label: "List", icon: List },
    { to: "releases", label: "Releases", icon: Rocket },
    { to: "settings", label: "Settings", icon: Settings },
  ];

  const ctx: ProjectOutletContext | null =
    project && meta ? { project, meta, reloadMeta, reloadProject, version, bump } : null;

  return (
    <AppShell title={project ? `${project.name}` : "Project"} contentClassName="p-0">
      {/* Project header */}
      <div className="border-b border-ink-200 bg-white px-6 pt-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {project ? <ProjectAvatar project={project} /> : <span className="h-10 w-10 animate-pulse rounded-xl bg-ink-100" />}
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-500">
                <NavLink to="/work/projects" className="hover:text-brand-600 hover:underline">Projects</NavLink>
                {project && <> / {project.project_type === "kanban" ? "Kanban" : "Scrum"} project</>}
              </p>
              <h2 className="truncate text-xl font-bold tracking-tight text-ink-900">
                {project?.name ?? "Loading…"}
                {project && <span className="ml-2 text-sm font-semibold text-ink-400">{project.key}</span>}
              </h2>
            </div>
          </div>
          <button className="btn-primary" onClick={() => setCreating(true)} disabled={!ctx}>
            <Plus className="h-4 w-4" /> Create issue
          </button>
        </div>
        <nav className="-mb-px mt-4 flex gap-1 overflow-x-auto">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? "border-brand-600 text-brand-700" : "border-transparent text-ink-500 hover:border-ink-300 hover:text-ink-800"
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-6 md:p-8">
        {ctx ? (
          <Outlet context={ctx} />
        ) : (
          <div className="grid gap-4 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-ink-100" />)}
          </div>
        )}
      </div>

      {ctx && creating && (
        <CreateIssueModal
          project={ctx.project}
          meta={ctx.meta}
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            bump();
            reloadMeta();
          }}
        />
      )}
      {ctx && selected && (
        <IssueDetailPanel
          issueKey={selected}
          meta={ctx.meta}
          onClose={close}
          onChanged={() => {
            bump();
            reloadMeta();
          }}
        />
      )}
    </AppShell>
  );
};

export default ProjectLayout;
