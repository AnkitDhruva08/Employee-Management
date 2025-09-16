import React, { useState } from 'react';
import { 
  User, 
  Calendar, 
  Clock, 
  Target, 
  TrendingUp, 
  Award,
  Bell,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  Coffee,
  Briefcase,
  Home,
  Car
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import Header from './header/Header';

const EmployeeDashboard = () => {
  // Dummy data
  const employeeData = {
    name: "Sarah Johnson",
    position: "Senior Software Developer",
    department: "Engineering",
    employeeId: "EMP-2024-001",
    joinDate: "March 15, 2022",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    email: "sarah.johnson@company.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA"
  };

  const performanceData = [
    { month: 'Jan', score: 85, target: 80 },
    { month: 'Feb', score: 88, target: 80 },
    { month: 'Mar', score: 92, target: 80 },
    { month: 'Apr', score: 87, target: 80 },
    { month: 'May', score: 95, target: 80 },
    { month: 'Jun', score: 91, target: 80 }
  ];

  const attendanceData = [
    { name: 'Present', value: 22, color: '#10B981' },
    { name: 'Absent', value: 2, color: '#EF4444' },
    { name: 'Late', value: 1, color: '#F59E0B' }
  ];

  const projectData = [
    { project: 'Web Portal', progress: 85, status: 'In Progress' },
    { project: 'Mobile App', progress: 100, status: 'Completed' },
    { project: 'API Integration', progress: 60, status: 'In Progress' },
    { project: 'Dashboard UI', progress: 30, status: 'Planning' }
  ];

  const recentActivities = [
    { time: '2 hours ago', activity: 'Completed code review for PR #245', type: 'work' },
    { time: '4 hours ago', activity: 'Attended team standup meeting', type: 'meeting' },
    { time: '1 day ago', activity: 'Submitted project milestone report', type: 'report' },
    { time: '2 days ago', activity: 'Completed React training course', type: 'learning' }
  ];

  const quickStats = [
    { title: 'Projects Active', value: '4', icon: Briefcase, color: 'bg-blue-500', change: '+2' },
    { title: 'Tasks Completed', value: '127', icon: CheckCircle, color: 'bg-green-500', change: '+15' },
    { title: 'Hours This Week', value: '42', icon: Clock, color: 'bg-purple-500', change: '+5' },
    { title: 'Team Rating', value: '4.8', icon: Award, color: 'bg-orange-500', change: '+0.2' }
  ];

  const upcomingEvents = [
    { time: '10:00 AM', title: 'Daily Standup', type: 'meeting' },
    { time: '2:00 PM', title: 'Client Presentation', type: 'presentation' },
    { time: '4:30 PM', title: 'Code Review Session', type: 'review' },
    { time: '6:00 PM', title: 'Team Building Event', type: 'social' }
  ];

  const [selectedTab, setSelectedTab] = useState('overview');

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
          <Header title="Employee Dashboard" />
          
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 to-indigo-50 p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Welcome back, {employeeData.name.split(' ')[0]}!</h2>
                <p className="text-blue-100">Ready to make today productive? You have 3 meetings and 8 tasks pending.</p>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm">Today's Date</p>
                <p className="text-xl font-semibold">{new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    <p className="text-green-500 text-sm font-medium mt-2">
                      {stat.change} this week
                    </p>
                  </div>
                  <div className={`${stat.color} rounded-full p-3`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Performance Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
              <div className="flex space-x-2">
                <button className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-600 rounded-full">6M</button>
                <button className="px-3 py-1 text-xs font-medium text-gray-500 rounded-full hover:bg-gray-100">1Y</button>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                    }} 
                  />
                  <Area type="monotone" dataKey="score" stroke="#3B82F6" fill="#93C5FD" strokeWidth={2} />
                  <Line type="monotone" dataKey="target" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Attendance Chart */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">This Month's Attendance</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {attendanceData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Projects and Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Projects */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Current Projects</h3>
            <div className="space-y-4">
              {projectData.map((project, index) => (
                <div key={index} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{project.project}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      project.status === 'Completed' ? 'bg-green-100 text-green-600' :
                      project.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                      'bg-yellow-100 text-yellow-600'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${project.progress}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-600">{project.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activities & Today's Schedule */}
          <div className="space-y-6">
            {/* Recent Activities */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
              <div className="space-y-3">
                {recentActivities.slice(0, 3).map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.activity}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Schedule</h3>
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <div key={index} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className="text-sm font-medium text-blue-600 w-16">{event.time}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                      <p className="text-xs text-gray-500 capitalize">{event.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'Apply Leave', icon: Calendar, color: 'bg-blue-500' },
              { name: 'Submit Report', icon: FileText, color: 'bg-green-500' },
              { name: 'Check Payslip', icon: DollarSign, color: 'bg-purple-500' },
              { name: 'Team Directory', icon: Users, color: 'bg-orange-500' },
              { name: 'Time Tracker', icon: Clock, color: 'bg-indigo-500' },
              { name: 'Help Desk', icon: AlertCircle, color: 'bg-red-500' }
            ].map((action, index) => {
              const IconComponent = action.icon;
              return (
                <button 
                  key={index}
                  className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className={`${action.color} rounded-full p-3 mb-2 group-hover:scale-110 transition-transform`}>
                    <IconComponent className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{action.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
};

export default EmployeeDashboard;