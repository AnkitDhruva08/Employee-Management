// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
// components/BugAnalytics.jsx
import React from "react";

const statusColors = {
  Open: "bg-gradient-to-r from-red-500 to-red-600",
  "In Progress": "bg-gradient-to-r from-orange-400 to-orange-500",
  Done: "bg-gradient-to-r from-green-500 to-green-600",
  Blocked: "bg-gradient-to-r from-red-700 to-red-800",
};

const priorityColors = {
  Low: "bg-gradient-to-r from-green-400 to-green-500",
  Medium: "bg-gradient-to-r from-yellow-400 to-yellow-500",
  High: "bg-gradient-to-r from-orange-500 to-orange-600",
  Critical: "bg-gradient-to-r from-red-600 to-red-700",
};

const BugAnalytics = ({ bugs }: any) => {
  const statusCounts = bugs.reduce((acc, bug) => {
    acc[bug.status] = (acc[bug.status] || 0) + 1;
    return acc;
  }, {});

  const priorityCounts = bugs.reduce((acc, bug) => {
    acc[bug.priority] = (acc[bug.priority] || 0) + 1;
    return acc;
  }, {});

  const totalBugs = bugs.length;
  const resolvedBugs = statusCounts.Done || 0;
  const resolutionRate = totalBugs > 0 ? (resolvedBugs / totalBugs) * 100 : 0;

  const getStatusIcon = (status) => {
    const icons = {
      Open: "🔴",
      "In Progress": "🟡",
      Done: "🟢",
      Blocked: "🔴",
    };
    return icons[status] || "⚫";
  };

  const getPriorityIcon = (priority) => {
    const icons = {
      Low: "🟢",
      Medium: "🟡",
      High: "🟠",
      Critical: "🔴",
    };
    return icons[priority] || "⚫";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {/* Total Bugs Card */}
      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-semibold">Total Bugs</p>
            <p className="text-3xl font-bold mt-2">{totalBugs}</p>
          </div>
          <div className="text-4xl">🐛</div>
        </div>
        <div className="mt-4 flex items-center text-blue-100 text-sm">
          <span>📊 All reported issues</span>
        </div>
      </div>

      {/* Resolution Rate Card */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm font-semibold">Resolution Rate</p>
            <p className="text-3xl font-bold mt-2">{resolutionRate.toFixed(1)}%</p>
          </div>
          <div className="text-4xl">🎯</div>
        </div>
        <div className="mt-4 flex items-center text-green-100 text-sm">
          <span>✅ {resolvedBugs} bugs resolved</span>
        </div>
      </div>

      {/* Status Distribution Card */}
      <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-purple-100 text-sm font-semibold">Status Distribution</p>
          <div className="text-2xl">📈</div>
        </div>
        <div className="space-y-3">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span>{getStatusIcon(status)}</span>
                <span className="text-sm">{status}</span>
              </div>
              <span className="font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Overview Card */}
      <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-orange-100 text-sm font-semibold">Priority Overview</p>
          <div className="text-2xl">⚡</div>
        </div>
        <div className="space-y-3">
          {Object.entries(priorityCounts).map(([priority, count]) => (
            <div key={priority} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span>{getPriorityIcon(priority)}</span>
                <span className="text-sm">{priority}</span>
              </div>
              <span className="font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BugAnalytics;