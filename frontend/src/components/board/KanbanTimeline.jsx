import React, { useState } from "react";
import { Calendar, User, ChevronRight } from "lucide-react";
import { toast } from "../components/Toast";

const TASKS_INITIAL = [
  {
    id: 1,
    title: "Design System Update",
    description: "Revamp the component library with new design tokens",
    assignee: { name: "Sarah Chen", avatar: "" },
    priority: "high",
    status: "todo",
    dueDate: "2025-10-15",
    tags: ["Design", "UI/UX"],
    progress: 0,
    timeline: [{ date: "2025-10-10", status: "created", user: "Sarah Chen" }],
  },
  {
    id: 2,
    title: "API Integration",
    description: "Connect frontend with new REST API endpoints",
    assignee: { name: "Mike Johnson", avatar: "" },
    priority: "critical",
    status: "in-progress",
    dueDate: "2025-10-12",
    tags: ["Backend", "API"],
    progress: 45,
    timeline: [
      { date: "2025-10-08", status: "created", user: "Mike Johnson" },
      { date: "2025-10-09", status: "started", user: "Mike Johnson" },
    ],
  },
  {
    id: 3,
    title: "User Dashboard",
    description: "Create analytics dashboard for end users",
    assignee: { name: "Emma Wilson", avatar: "" },
    priority: "medium",
    status: "in-progress",
    dueDate: "2025-10-18",
    tags: ["Frontend", "Analytics"],
    progress: 70,
    timeline: [
      { date: "2025-10-05", status: "created", user: "Emma Wilson" },
      { date: "2025-10-06", status: "started", user: "Emma Wilson" },
      { date: "2025-10-08", status: "progress", user: "Emma Wilson" },
    ],
  },
  {
    id: 4,
    title: "Database Optimization",
    description: "Improve query performance and indexing",
    assignee: { name: "Alex Kumar", avatar: "" },
    priority: "high",
    status: "review",
    dueDate: "2025-10-14",
    tags: ["Database", "Performance"],
    progress: 90,
    timeline: [
      { date: "2025-10-03", status: "created", user: "Alex Kumar" },
      { date: "2025-10-04", status: "started", user: "Alex Kumar" },
      { date: "2025-10-07", status: "review", user: "Alex Kumar" },
    ],
  },
  {
    id: 5,
    title: "Mobile Responsiveness",
    description: "Make app fully responsive on all devices",
    assignee: { name: "Lisa Park", avatar: "" },
    priority: "medium",
    status: "done",
    dueDate: "2025-10-10",
    tags: ["Frontend", "Mobile"],
    progress: 100,
    timeline: [
      { date: "2025-10-01", status: "created", user: "Lisa Park" },
      { date: "2025-10-02", status: "started", user: "Lisa Park" },
      { date: "2025-10-05", status: "review", user: "Lisa Park" },
      { date: "2025-10-07", status: "completed", user: "Lisa Park" },
    ],
  },
];

const COLUMNS = [
  { id: "todo",        title: "To Do",       dot: "bg-slate-400"  },
  { id: "in-progress", title: "In Progress", dot: "bg-blue-500"   },
  { id: "review",      title: "Review",      dot: "bg-yellow-500" },
  { id: "done",        title: "Done",        dot: "bg-green-500"  },
];

const PRIORITY_META = {
  low:      { bg: "bg-green-50",  text: "text-green-700",  border: "border-green-200"  },
  medium:   { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200" },
  high:     { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
  critical: { bg: "bg-red-50",    text: "text-red-700",    border: "border-red-200"    },
};

// Avatar initials fallback
const Avatar = ({ name, size = "w-7 h-7" }) => (
  <div className={`${size} rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center text-[10px] font-black ring-2 ring-white flex-shrink-0`}>
    {name?.[0]?.toUpperCase() ?? "?"}
  </div>
);

const KanbanTimeline = () => {
  const [tasks, setTasks] = useState(TASKS_INITIAL);
  const [selectedTask, setSelectedTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (task) => setDraggedTask(task);
  const handleDragOver  = (e, colId) => { e.preventDefault(); setDragOverCol(colId); };
  const handleDragLeave = () => setDragOverCol(null);

  const handleDrop = (colId) => {
    setDragOverCol(null);
    if (!draggedTask || draggedTask.status === colId) { setDraggedTask(null); return; }
    const col = COLUMNS.find((c) => c.id === colId);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === draggedTask.id
          ? {
              ...t,
              status: colId,
              timeline: [
                ...t.timeline,
                { date: new Date().toISOString().split("T")[0], status: `moved to ${col.title}`, user: t.assignee.name },
              ],
            }
          : t
      )
    );
    toast.success("Task Moved", `"${draggedTask.title}" → ${col.title}`);
    setDraggedTask(null);
  };

  return (
    <div className="p-6 bg-gradient-to-tl from-slate-100/40 via-slate-50 to-white min-h-screen">

      {/* Page Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl px-6 py-5 flex items-center justify-between mb-6 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Project <span className="text-blue-600">Timeline Board</span>
          </h2>
          <p className="text-xs font-medium text-slate-400 mt-0.5">
            Drag tasks between columns to update their status
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>{tasks.length} tasks</span>
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          const isOver   = dragOverCol === col.id;
          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={() => handleDrop(col.id)}
              className={`bg-white border rounded-2xl shadow-sm transition-all ${
                isOver ? "border-blue-400 ring-2 ring-blue-100" : "border-slate-200/80"
              }`}
            >
              {/* Column Header */}
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">{col.title}</span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200/80">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="p-3 space-y-2.5 min-h-[360px]">
                {colTasks.map((task) => {
                  const pm = PRIORITY_META[task.priority] || {};
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task)}
                      onClick={() => setSelectedTask(task)}
                      className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
                    >
                      {/* Title + Priority */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-xs font-black text-slate-800 leading-snug flex-1">{task.title}</h4>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${pm.bg} ${pm.text} ${pm.border}`}>
                          {task.priority}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-[11px] text-slate-500 mb-3 line-clamp-2 leading-relaxed">{task.description}</p>

                      {/* Progress */}
                      {task.progress > 0 && (
                        <div className="mb-3">
                          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
                            <span>Progress</span>
                            <span>{task.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5">
                            <div
                              className="bg-gradient-to-r from-blue-600 to-cyan-600 h-1.5 rounded-full transition-all duration-500"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {task.tags.map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <Avatar name={task.assignee.name} />
                          <span className="text-[10px] font-semibold text-slate-600">{task.assignee.name}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                          <Calendar className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colTasks.length === 0 && (
                  <div className={`flex items-center justify-center h-24 rounded-xl border-2 border-dashed transition-colors ${
                    isOver ? "border-blue-300 bg-blue-50/50" : "border-slate-200"
                  }`}>
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Drop here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex-1 pr-4">
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {(() => {
                    const pm = PRIORITY_META[selectedTask.priority] || {};
                    return (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pm.bg} ${pm.text} ${pm.border}`}>
                        {selectedTask.priority} priority
                      </span>
                    );
                  })()}
                  {selectedTask.tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-sm font-black text-slate-800 tracking-tight">{selectedTask.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedTask.description}</p>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold flex-shrink-0"
              >
                ×
              </button>
            </div>

            {/* Info Cards */}
            <div className="px-6 py-4 grid grid-cols-3 gap-3 border-b border-slate-100">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Assignee</p>
                <div className="flex items-center gap-1.5">
                  <Avatar name={selectedTask.assignee.name} />
                  <span className="text-xs font-bold text-slate-700">{selectedTask.assignee.name}</span>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Due Date</p>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs font-bold text-slate-700">{selectedTask.dueDate}</span>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Progress</p>
                <p className="text-xl font-black text-blue-600">{selectedTask.progress}<span className="text-xs font-semibold text-slate-400">%</span></p>
              </div>
            </div>

            {/* Timeline */}
            <div className="px-6 py-5 overflow-y-auto max-h-72">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Activity Timeline</p>
              <div className="relative">
                <div className="absolute left-3 top-0 bottom-0 w-px bg-slate-200" />
                <div className="space-y-3">
                  {selectedTask.timeline.map((event, idx) => (
                    <div key={idx} className="relative pl-9">
                      <div className="absolute left-1.5 w-3 h-3 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full border-2 border-white shadow-sm top-1" />
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-slate-700 capitalize">{event.status}</span>
                          <span className="text-[10px] font-semibold text-slate-400">{event.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                          <User className="w-3 h-3" />
                          <span className="font-semibold">{event.user}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 rounded-b-2xl border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanTimeline;