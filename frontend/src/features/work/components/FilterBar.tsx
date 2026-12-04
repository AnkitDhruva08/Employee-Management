import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import type { IssueFilters, IssueTypeKey, ProjectMeta } from "../types";
import { Avatar, ISSUE_TYPES, IssueTypeIcon } from "./icons";

interface Props {
  meta: ProjectMeta;
  value: IssueFilters;
  onChange: (f: IssueFilters) => void;
  showEpics?: boolean;
  right?: React.ReactNode;
}

const toggle = <T,>(arr: T[] | undefined, v: T): T[] => {
  const a = arr ?? [];
  return a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
};

/** Jira-style quick filters: search, assignee avatars, "Only my issues", type and epic chips. */
const FilterBar: React.FC<Props> = ({ meta, value, onChange, showEpics = true, right }) => {
  const [q, setQ] = useState(value.q ?? "");
  useEffect(() => {
    const t = setTimeout(() => q !== (value.q ?? "") && onChange({ ...value, q }), 300);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const active =
    !!value.q || !!value.mine || !!value.assignee?.length || !!value.type?.length || !!value.epic?.length || !!value.priority?.length;

  const chip = (on: boolean) =>
    `inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
      on ? "border-brand-200 bg-brand-50 text-brand-700" : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
    }`;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search issues" className="form-input w-56 py-2 pl-9" />
      </div>

      <div className="flex items-center -space-x-1.5">
        {meta.members.slice(0, 8).map((m) => {
          const on = value.assignee?.includes(m.id);
          return (
            <button
              key={m.id}
              onClick={() => onChange({ ...value, assignee: toggle(value.assignee, m.id) })}
              className={`rounded-full transition hover:z-10 hover:-translate-y-0.5 ${on ? "z-10 ring-2 ring-brand-600 ring-offset-1" : ""}`}
              title={m.name}
            >
              <Avatar name={m.name} src={m.avatar} size={30} />
            </button>
          );
        })}
      </div>

      <button className={chip(!!value.mine)} onClick={() => onChange({ ...value, mine: !value.mine })}>Only my issues</button>

      {(["story", "task", "bug"] as IssueTypeKey[]).map((t) => (
        <button key={t} className={chip(!!value.type?.includes(t))} onClick={() => onChange({ ...value, type: toggle(value.type, t) })}>
          <IssueTypeIcon type={t} /> {ISSUE_TYPES[t].label}
        </button>
      ))}

      {showEpics && meta.epics.length > 0 && (
        <select
          className="form-input w-auto py-1.5 text-xs"
          value={value.epic?.[0] ?? ""}
          onChange={(e) => onChange({ ...value, epic: e.target.value ? [Number(e.target.value)] : [] })}
        >
          <option value="">All epics</option>
          {meta.epics.map((e) => <option key={e.id} value={e.id}>{e.key} · {e.summary}</option>)}
        </select>
      )}

      {active && (
        <button
          className="inline-flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-800"
          onClick={() => {
            setQ("");
            onChange({});
          }}
        >
          <X className="h-3.5 w-3.5" /> Clear filters
        </button>
      )}
      {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
    </div>
  );
};

export default FilterBar;
