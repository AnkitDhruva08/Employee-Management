import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from '@/features/marketing/pages/LandingPage';
import Register from '@/features/auth/pages/Register';
import Role from '@/features/hrm/roles/pages/Roles'
import AddEmployee from '@/features/employees/pages/AddEmployee';
import Login from '@/features/auth/pages/Login';
import Dashboard from '@/features/dashboard/pages/Dashboard';
import Leave from '@/features/hrm/leave/pages/MyLeaves';
import EmployeeTable from '@/features/employees/pages/EmployeeList';
import LeaveTable from '@/features/hrm/leave/pages/LeaveRequests';
import Attendance from '@/features/hrm/attendance/pages/AttendanceDashboard';
import HoliDays from '@/features/hrm/holidays/pages/Holidays';
import Profile from '@/features/employees/pages/EmployeeProfile';
import EmployeeForm from '@/features/employees/components/forms/EmployeeForm';
import UserProfilePage from '@/features/employees/pages/MyProfile';
import ProfileDropdown from '@/shared/layouts/ProfileDropdown';
import Projects from '@/features/projects/pages/Projects';
import Events from '@/features/hrm/events/pages/Events';
import EmplyeeViews from '@/features/employees/pages/EmployeeDetails';
import BugTracker from '@/features/projects/pages/BugTracker';
import TaskDahboard from '@/features/tasks/pages/TaskDashboard';
import EmployeeTasksToday from '@/features/tasks/pages/EmployeeTasksToday';
import ProjectCreationModal from '@/features/projects/components/ProjectCreationModal';
import Notification from '@/features/notifications/pages/Notifications';
import CreateTask from '@/features/tasks/pages/TaskManagement';
import Messaging from '@/features/messaging/pages/Messaging';
import KanbanBoard from '@/features/board/pages/KanbanBoard';
import ResetPassword from '@/features/auth/pages/ResetPassword';
import ForgetPassword from '@/features/auth/pages/ForgotPassword';
import ToastContainer from '@/shared/components/feedback/Toast';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employee-dashboard/:id" element={<Dashboard />} />
        <Route path="/employees/:id" element={<Dashboard />} />
        <Route path="/role" element={<Role />} />
        <Route path="/add-employees" element={<AddEmployee />} />
        <Route path="/add-employees/:id" element={<AddEmployee />} />
        <Route path="/login" element={<Login />} />
        <Route path="/leave-details" element={<Leave />} />
        <Route path="/employee-details" element={<EmployeeTable />} />
        <Route path="/leave-table" element={<LeaveTable />} />
        <Route path="/attendance-module" element={<Attendance />} />
        <Route path="/holidays" element={<HoliDays />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/employee-form/:id" element={<EmployeeForm />} />
        <Route path="/profile-page" element={<UserProfilePage />} />
        <Route path="/employee-views/:id" element={<EmplyeeViews />} />
        <Route path="/profile-dropdown" element={<ProfileDropdown />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<Projects />} />
        <Route path="/events" element={<Events />} />
        <Route path="/bugs-reportes" element={<BugTracker />} />
        <Route path="/bugs-reportes/:id" element={<BugTracker />} />
        <Route path="/employee-task-today" element={<EmployeeTasksToday />} />
        <Route path="/task-dashboard/:id" element={<TaskDahboard />} />
        <Route path="/task-dashboard" element={<TaskDahboard />} />
        <Route path="/create-task" element={<CreateTask />} />
        <Route path="/project-modal" element={<ProjectCreationModal />} />
        <Route path="/notifications" element={<Notification />} />
        <Route path="/notification/:id" element={<Notification />} />
        <Route path="/messaging" element={<Messaging />} />
        <Route path="/kanban-board/:id" element={<KanbanBoard />} />

      </Routes>

      <ToastContainer />
    </Router>
  );
}

export default App;
