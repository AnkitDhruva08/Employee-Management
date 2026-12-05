import React, { useState } from "react";
import { Trophy } from "lucide-react";
import Modal from "@/shared/components/ui/Modal";
import { toast } from "@/shared/components/feedback/Toast";
import { workApi } from "../api";
import type { Sprint } from "../types";

interface Props {
  sprint: Sprint;
  sprints: Sprint[];
  openCount: number;
  doneCount: number;
  onClose: () => void;
  onDone: () => void;
}

const CompleteSprintModal: React.FC<Props> = ({ sprint, sprints, openCount, doneCount, onClose, onDone }) => {
  const targets = sprints.filter((s) => s.id !== sprint.id && s.state === "future");
  const [moveTo, setMoveTo] = useState<string>("backlog");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const r = await workApi.completeSprint(sprint.id, moveTo === "backlog" ? null : Number(moveTo));
      toast.success(`${sprint.name} completed`, `${r.moved} open issue${r.moved === 1 ? "" : "s"} moved`);
      onDone();
    } catch (e) {
      toast.error("Could not complete sprint", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Complete ${sprint.name}`}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={busy}>{busy ? "Completing…" : "Complete sprint"}</button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-lg">
          <Trophy className="h-7 w-7" />
        </span>
        <p className="mt-4 text-sm text-ink-600">
          This sprint contains <b className="text-ink-900">{doneCount} completed</b> and <b className="text-ink-900">{openCount} open</b> issues.
        </p>
      </div>
      {openCount > 0 && (
        <label className="mt-5 block">
          <span className="form-label">Move open issues to</span>
          <select className="form-input" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
            <option value="backlog">Backlog</option>
            {targets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      )}
    </Modal>
  );
};

export default CompleteSprintModal;
