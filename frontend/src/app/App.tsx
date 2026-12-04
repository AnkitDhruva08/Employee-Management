import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '@/features/marketing/pages/LandingPage';
import Login from '@/features/auth/pages/Login';
import ToastContainer from '@/shared/components/feedback/Toast';

// Route-level code splitting: each page is its own chunk.
const Role = lazy(() => import('@/features/hrm/roles/pages/Roles'));
const YourWorkPage = lazy(() => import('@/features/work/pages/YourWorkPage'));
const ProjectsDirectory = lazy(() => import('@/features/work/pages/ProjectsDirectory'));
const ProjectLayout = lazy(() => import('@/features/work/components/ProjectLayout'));
const SummaryPage = lazy(() => import('@/features/work/pages/SummaryPage'));
const BacklogPage = lazy(() => import('@/features/work/pages/BacklogPage'));
const BoardPage = lazy(() => import('@/features/work/pages/BoardPage'));
const ListPage = lazy(() => import('@/features/work/pages/ListPage'));
const ReleasesPage = lazy(() => import('@/features/work/pages/ReleasesPage'));
const SettingsPage = lazy(() => import('@/features/work/pages/SettingsPage'));
const IssuePage = lazy(() => import('@/features/work/pages/IssuePage'));
const Register = lazy(() => import('@/features/auth/pages/Register'));
const AddEmployee = lazy(() => import('@/features/employees/pages/AddEmployee'));
const Dashboard = lazy(() => import('@/features/dashboard/pages/Dashboard'));
const Leave = lazy(() => import('@/features/hrm/leave/pages/MyLeaves'));
const EmployeeTable = lazy(() => import('@/features/employees/pages/EmployeeList'));
const LeaveTable = lazy(() => import('@/features/hrm/leave/pages/LeaveRequests'));
const Attendance = lazy(() => import('@/features/hrm/attendance/pages/AttendanceDashboard'));
const HoliDays = lazy(() => import('@/features/hrm/holidays/pages/Holidays'));
const Profile = lazy(() => import('@/features/employees/pages/EmployeeProfile'));
const EmployeeForm = lazy(() => import('@/features/employees/components/forms/EmployeeForm'));
const UserProfilePage = lazy(() => import('@/features/employees/pages/MyProfile'));
const ProfileDropdown = lazy(() => import('@/shared/layouts/ProfileDropdown'));
const Events = lazy(() => import('@/features/hrm/events/pages/Events'));
const EmplyeeViews = lazy(() => import('@/features/employees/pages/EmployeeDetails'));
const Notification = lazy(() => import('@/features/notifications/pages/Notifications'));
const Messaging = lazy(() => import('@/features/messaging/pages/Messaging'));
const ResetPassword = lazy(() => import('@/features/auth/pages/ResetPassword'));
const ForgetPassword = lazy(() => import('@/features/auth/pages/ForgotPassword'));

function App() {
  return (
    <Router>
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center bg-ink-50">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
          </div>
        }
      >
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
        <Route path="/projects" element={<Navigate to="/work/projects" replace />} />
        <Route path="/projects/:id" element={<Navigate to="/work/projects" replace />} />
        <Route path="/events" element={<Events />} />
        <Route path="/bugs-reportes" element={<Navigate to="/work/projects" replace />} />
        <Route path="/bugs-reportes/:id" element={<Navigate to="/work/projects" replace />} />
        <Route path="/employee-task-today" element={<Navigate to="/work" replace />} />
        <Route path="/task-dashboard/:id" element={<Navigate to="/work" replace />} />
        <Route path="/task-dashboard" element={<Navigate to="/work" replace />} />
        <Route path="/create-task" element={<Navigate to="/work/projects" replace />} />
                <Route path="/notifications" element={<Notification />} />
        <Route path="/notification/:id" element={<Notification />} />
        <Route path="/messaging" element={<Messaging />} />
        <Route path="/kanban-board/:id" element={<Navigate to="/work/projects" replace />} />

        {/* Work management (Jira-style) */}
        <Route path="/work" element={<YourWorkPage />} />
        <Route path="/work/projects" element={<ProjectsDirectory />} />
        <Route path="/work/projects/:projectId" element={<ProjectLayout />}>
          <Route index element={<Navigate to="board" replace />} />
          <Route path="summary" element={<SummaryPage />} />
          <Route path="backlog" element={<BacklogPage />} />
          <Route path="board" element={<BoardPage />} />
          <Route path="list" element={<ListPage />} />
          <Route path="releases" element={<ReleasesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="issues/:issueKey" element={<IssuePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      </Suspense>

      <ToastContainer />
    </Router>
  );
}

export default App;
