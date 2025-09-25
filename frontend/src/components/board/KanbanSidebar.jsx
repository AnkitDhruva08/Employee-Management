"use client";
import React, { useState, useRef, useEffect } from "react";
import Swal from "sweetalert2";
import Sidebar from "../sidebar/Sidebar";

const KanbanSidebar = ({ sidebarOpen, setSidebarOpen }) => {
  // Dummy data for sidebar
  const [sidebarData] = useState({
    projects: [
      { id: 1, name: "Website Redesign", color: "bg-blue-500", tasks: 12 },
      { id: 2, name: "Mobile App", color: "bg-green-500", tasks: 8 },
      { id: 3, name: "API Development", color: "bg-purple-500", tasks: 15 },
      { id: 4, name: "Marketing Campaign", color: "bg-orange-500", tasks: 6 },
      { id: 5, name: "Bug Fixes", color: "bg-red-500", tasks: 23 }
    ],
    teams: [
      { id: 1, name: "Frontend Team", members: 4, online: true },
      { id: 2, name: "Backend Team", members: 3, online: true },
      { id: 3, name: "Design Team", members: 2, online: false },
      { id: 4, name: "QA Team", members: 3, online: true }
    ],
    recentActivity: [
      { id: 1, action: "created task", user: "Alice", task: "Homepage Design", time: "2 min ago" },
      { id: 2, action: "moved task", user: "Bob", task: "User Authentication", time: "10 min ago" },
      { id: 3, action: "completed task", user: "Charlie", task: "API Documentation", time: "1 hour ago" },
      { id: 4, action: "added comment", user: "Diana", task: "Mobile Navigation", time: "2 hours ago" }
    ],
    userStats: {
      totalTasks: 64,
      completed: 28,
      inProgress: 18,
      pending: 18
    }
  });

  return (
    <>
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-2 rounded-lg shadow-lg hover:bg-gray-700 transition-colors"
        >
          {sidebarOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        bg-gradient-to-b from-gray-800 to-gray-900 text-white
        w-64 p-6 shadow-xl transform transition-transform duration-300 ease-in-out
        overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Kanban Board
          </h2>
          <p className="text-gray-400 text-sm">Project Management Dashboard</p>
        </div>

        {/* Quick Stats */}
        <div className="mb-8 p-4 bg-gray-700 rounded-lg">
          <h3 className="font-semibold mb-3 text-gray-300">Quick Stats</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-2 bg-gray-600 rounded">
              <div className="text-lg font-bold text-blue-300">{sidebarData.userStats.totalTasks}</div>
              <div className="text-xs text-gray-400">Total Tasks</div>
            </div>
            <div className="text-center p-2 bg-gray-600 rounded">
              <div className="text-lg font-bold text-green-300">{sidebarData.userStats.completed}</div>
              <div className="text-xs text-gray-400">Completed</div>
            </div>
            <div className="text-center p-2 bg-gray-600 rounded">
              <div className="text-lg font-bold text-yellow-300">{sidebarData.userStats.inProgress}</div>
              <div className="text-xs text-gray-400">In Progress</div>
            </div>
            <div className="text-center p-2 bg-gray-600 rounded">
              <div className="text-lg font-bold text-red-300">{sidebarData.userStats.pending}</div>
              <div className="text-xs text-gray-400">Pending</div>
            </div>
          </div>
        </div>

        {/* Projects Section */}
        <div className="mb-8">
          <h3 className="font-semibold mb-3 text-gray-300 flex items-center justify-between">
            <span>Projects</span>
            <span className="text-xs bg-gray-600 px-2 py-1 rounded">{sidebarData.projects.length}</span>
          </h3>
          <div className="space-y-2">
            {sidebarData.projects.map(project => (
              <div key={project.id} className="flex items-center p-2 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                <div className={`w-3 h-3 ${project.color} rounded-full mr-3`}></div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{project.name}</div>
                  <div className="text-xs text-gray-400">{project.tasks} tasks</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Teams Section */}
        <div className="mb-8">
          <h3 className="font-semibold mb-3 text-gray-300">Teams</h3>
          <div className="space-y-3">
            {sidebarData.teams.map(team => (
              <div key={team.id} className="flex items-center justify-between p-2 hover:bg-gray-700 rounded-lg cursor-pointer">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${team.online ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                  <div>
                    <div className="text-sm font-medium">{team.name}</div>
                    <div className="text-xs text-gray-400">{team.members} members</div>
                  </div>
                </div>
                <div className={`text-xs px-2 py-1 rounded ${team.online ? 'bg-green-500' : 'bg-gray-600'}`}>
                  {team.online ? 'Online' : 'Offline'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mb-8">
          <h3 className="font-semibold mb-3 text-gray-300">Recent Activity</h3>
          <div className="space-y-3">
            {sidebarData.recentActivity.map(activity => (
              <div key={activity.id} className="text-sm p-2 hover:bg-gray-700 rounded-lg">
                <div className="flex justify-between items-start">
                  <span className="font-medium text-blue-300">{activity.user}</span>
                  <span className="text-xs text-gray-400">{activity.time}</span>
                </div>
                <div className="text-gray-300">
                  {activity.action} <span className="text-white font-medium">"{activity.task}"</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add New Project Button */}
        <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center">
          <span className="mr-2">+</span> Add New Project
        </button>

        {/* Close Button for Mobile */}
        <button 
          className="lg:hidden w-full mt-4 bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded-lg transition-colors"
          onClick={() => setSidebarOpen(false)}
        >
          Close Sidebar
        </button>
      </aside>
    </>
  );
};

export default KanbanSidebar;