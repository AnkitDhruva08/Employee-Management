import { useOutletContext, useSearchParams } from "react-router-dom";
import type { Project, ProjectMeta } from "./types";

export interface ProjectOutletContext {
  project: Project;
  meta: ProjectMeta;
  reloadMeta: () => Promise<void>;
  reloadProject: () => Promise<void>;
  /** bump to make child views refetch after an issue changes anywhere */
  version: number;
  bump: () => void;
}

export const useProject = () => useOutletContext<ProjectOutletContext>();

/** Jira-style ?selectedIssue=EPR-12 deep link for the issue side panel. */
export function useSelectedIssue() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("selectedIssue");
  const open = (key: string) => {
    const next = new URLSearchParams(params);
    next.set("selectedIssue", key);
    setParams(next, { replace: false });
  };
  const close = () => {
    const next = new URLSearchParams(params);
    next.delete("selectedIssue");
    setParams(next, { replace: true });
  };
  return { selected, open, close };
}
