import React, { useState } from "react";

const KanbanTimeline = () => {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Design System Update",
      description: "Revamp the component library with new design tokens",
      assignee: { name: "Sarah Chen", avatar: "https://i.pravatar.cc/150?img=1" },
      priority: "high",
      status: "todo",
      dueDate: "2025-10-15",
      tags: ["Design", "UI/UX"],
      progress: 0,
      timeline: [
        { date: "2025-10-10", status: "created", user: "Sarah Chen" }
      ]
    },
    {
      id: 2,
      title: "API Integration",
      description: "Connect frontend with new REST API endpoints",
      assignee: { name: "Mike Johnson", avatar: "https://i.pravatar.cc/150?img=2" },
      priority: "critical",
      status: "in-progress",
      dueDate: "2025-10-12",
      tags: ["Backend", "API"],
      progress: 45,
      timeline: [
        { date: "2025-10-08", status: "created", user: "Mike Johnson" },
        { date: "2025-10-09", status: "started", user: "Mike Johnson" }
      ]
    },
    {
      id: 3,
      title: "User Dashboard",
      description: "Create analytics dashboard for end users",
      assignee: { name: "Emma Wilson", avatar: "https://i.pravatar.cc/150?img=3" },
      priority: "medium",
      status: "in-progress",
      dueDate: "2025-10-18",
      tags: ["Frontend", "Analytics"],
      progress: 70,
      timeline: [
        { date: "2025-10-05", status: "created", user: "Emma Wilson" },
        { date: "2025-10-06", status: "started", user: "Emma Wilson" },
        { date: "2025-10-08", status: "progress", user: "Emma Wilson" }
      ]
    },
    {
      id: 4,
      title: "Database Optimization",
      description: "Improve query performance and indexing",
      assignee: { name: "Alex Kumar", avatar: "https://i.pravatar.cc/150?img=4" },
      priority: "high",
      status: "review",
      dueDate: "2025-10-14",
      tags: ["Database", "Performance"],
      progress: 90,
      timeline: [
        { date: "2025-10-03", status: "created", user: "Alex Kumar" },
        { date: "2025-10-04", status: "started", user: "Alex Kumar" },
        { date: "2025-10-07", status: "review", user: "Alex Kumar" }
      ]
    },
    {
      id: 5,
      title: "Mobile Responsiveness",
      description: "Make app fully responsive on all devices",
      assignee: { name: "Lisa Park", avatar: "https://i.pravatar.cc/150?img=5" },
      priority: "medium",
      status: "done",
      dueDate: "2025-10-10",
      tags: ["Frontend", "Mobile"],
      progress: 100,
      timeline: [
        { date: "2025-10-01", status: "created", user: "Lisa Park" },
        { date: "2025-10-02", status: "started", user: "Lisa Park" },
        { date: "2025-10-05", status: "review", user: "Lisa Park" },
        { date: "2025-10-07", status: "completed", user: "Lisa Park" }
      ]
    }
  ]);

  const [selectedTask, setSelectedTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);

  const columns = [
    { id: "todo", title: "To Do", color: "from-blue-500 to-cyan-500", icon: "📋", count: 0 },
    { id: "in-progress", title: "In Progress", color: "from-yellow-500 to-orange-500", icon: "🚀", count: 0 },
    { id: "review", title: "Review", color: "from-purple-500 to-pink-500", icon: "👀", count: 0 },
    { id: "done", title: "Done", color: "from-green-500 to-emerald-500", icon: "✅", count: 0 }
  ];

  columns.forEach(col => {
    col.count = tasks.filter(t => t.status === col.id).length;
  });

  const priorityColors = {
    low: "bg-green-100 text-green-700 border-green-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    high: "bg-orange-100 text-orange-700 border-orange-200",
    critical: "bg-red-100 text-red-700 border-red-200"
  };

  const handleDragStart = (task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (status) => {
    if (draggedTask) {
      setTasks(tasks.map(task => 
        task.id === draggedTask.id 
          ? { 
              ...task, 
              status, 
              timeline: [...task.timeline, { 
                date: new Date().toISOString().split('T')[0], 
                status: `moved to ${status}`, 
                user: task.assignee.name 
              }]
            }
          : task
      ));
      setDraggedTask(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      {/* Header */}
      <div className="max-w-[1800px] mx-auto mb-8">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <span className="text-5xl">📊</span>
                Project Timeline Board
              </h1>
              <p className="text-gray-300 text-lg">Track your team's progress with visual timeline</p>
            </div>
            <div className="flex gap-3">
              <button className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all backdrop-blur-sm border border-white/30 font-semibold">
                📅 Calendar View
              </button>
              <button className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all shadow-lg font-semibold">
                ➕ Add Task
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((column) => (
            <div
              key={column.id}
              className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(column.id)}
            >
              {/* Column Header */}
              <div className={`bg-gradient-to-r ${column.color} rounded-2xl p-4 mb-6 shadow-lg`}>
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{column.icon}</span>
                    <div>
                      <h3 className="font-bold text-xl">{column.title}</h3>
                      <p className="text-white/80 text-sm">{column.count} tasks</p>
                    </div>
                  </div>
                  <div className="bg-white/30 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">
                    {column.count}
                  </div>
                </div>
              </div>

              {/* Tasks */}
              <div className="space-y-4 min-h-[400px]">
                {tasks
                  .filter((task) => task.status === column.id)
                  .map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task)}
                      onClick={() => setSelectedTask(task)}
                      className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-move hover:scale-105 border-2 border-transparent hover:border-indigo-400"
                    >
                      {/* Task Header */}
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-gray-800 text-lg flex-1 pr-2">
                          {task.title}
                        </h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${priorityColors[task.priority]} uppercase`}>
                          {task.priority}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {task.description}
                      </p>

                      {/* Progress Bar */}
                      {task.progress > 0 && (
                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Progress</span>
                            <span className="font-bold">{task.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {task.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <img
                            src={task.assignee.avatar}
                            alt={task.assignee.name}
                            className="w-8 h-8 rounded-full border-2 border-indigo-400"
                          />
                          <span className="text-sm font-semibold text-gray-700">
                            {task.assignee.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-600 text-sm">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
                          </svg>
                          <span className="font-medium">{task.dueDate}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Modal */}
      {selectedTask && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
              
              <div className="relative flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${priorityColors[selectedTask.priority]} bg-white`}>
                      {selectedTask.priority.toUpperCase()}
                    </span>
                    {selectedTask.tags.map((tag, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white/20 text-white rounded-lg text-sm font-semibold backdrop-blur-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {selectedTask.title}
                  </h2>
                  <p className="text-white/90 text-lg">
                    {selectedTask.description}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="ml-4 p-2 hover:bg-white/20 rounded-xl transition-all"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto max-h-[60vh]">
              {/* Task Info Cards */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-semibold mb-1">Assignee</div>
                  <div className="flex items-center gap-2">
                    <img src={selectedTask.assignee.avatar} alt="" className="w-8 h-8 rounded-full" />
                    <span className="font-bold text-gray-800">{selectedTask.assignee.name}</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 border border-purple-200">
                  <div className="text-purple-600 text-sm font-semibold mb-1">Due Date</div>
                  <div className="font-bold text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
                    </svg>
                    {selectedTask.dueDate}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-semibold mb-1">Progress</div>
                  <div className="font-bold text-gray-800 text-2xl">{selectedTask.progress}%</div>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <span className="text-3xl">⏱️</span>
                  Activity Timeline
                </h3>
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500" />
                  
                  {/* Timeline Items */}
                  <div className="space-y-6">
                    {selectedTask.timeline.map((event, idx) => (
                      <div key={idx} className="relative pl-16 group">
                        {/* Timeline Dot */}
                        <div className="absolute left-4 w-5 h-5 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full border-4 border-white shadow-lg group-hover:scale-125 transition-transform" />
                        
                        {/* Event Card */}
                        <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-5 shadow-md hover:shadow-xl transition-all border border-gray-200 group-hover:border-indigo-300">
                          <div className="flex items-start justify-between mb-2">
                            <span className="font-bold text-gray-800 capitalize text-lg">
                              {event.status}
                            </span>
                            <span className="text-sm text-gray-500 font-medium flex items-center gap-1">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
                              </svg>
                              {event.date}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                            </svg>
                            <span className="font-semibold">{event.user}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { 
            opacity: 0;
            transform: scale(0.95);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default KanbanTimeline;