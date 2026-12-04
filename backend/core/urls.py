"""API routes for the core app (mounted under /api/ in backend/urls.py).

Routes are grouped by domain. Paths are part of the public API used by the
React frontend - change them only together with frontend/src/utils/api.js.
"""
from django.urls import path, re_path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from core.utils.drop_down_utils import EmployeeDropDownView, ProjectDropDownView
from core.views.attendance_views import AttendanceView
from core.views.auth_views import ChangePasswordView, CompanyRegisterView, ForgotPasswordView, LoginLogoutView
from core.views.common_views import TagListCreateView, get_user_avatar
from core.views.dashboard_views import DashboardLinkViewSet, DashboardView, ProjectSideBarView, TaskSideBarView
from core.views.employee_report_views import EmployeePDFReportView
from core.views.employee_views import (
    CurrentEmployeeView,
    EmployeeBankDetailsView,
    EmployeeDocumentUploadView,
    EmployeeEmergencyContactView,
    EmployeeFormViews,
    EmployeeProfileViewSet,
    EmployeeReportingDropDown,
    EmployeeViewSet,
    NomineeDetailsView,
    ProfileImageUploadView,
)
from core.views.event_views import EventViewSet
from core.views.file_views import get_pdf
from core.views.holidays_views import HolidaysViewset
from core.views.kanban_views import KanbanColumnMoveView, KanbanColumnViews, KanbanTasksViews
from core.views.leave_views import (
    EmployeeLeaveRequestView,
    EmployeeLeaveSummaryView,
    LeaveRequestViewSet,
    LeaveTypeAPIView,
)
from core.views.notification_views import NotificationView, UnreadNotificationView
from core.views.project_views import BugsReportsA, ProjectManagement
from core.views.role_views import RoleViews
from core.views.task_views import TaskManagementViews, TaskTrackingViews

# --- Authentication ---------------------------------------------------------
auth_urls = [
    path("login/", LoginLogoutView.as_view(), name="login"),
    path("logout/", LoginLogoutView.as_view(), name="logout"),
    path("forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("register/", CompanyRegisterView.as_view(), name="company-register"),
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]

# --- Dashboard & navigation -------------------------------------------------
dashboard_urls = [
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("dashboard-link/", DashboardLinkViewSet.as_view(), name="dashboard-link"),
    path("project-sidebar/", ProjectSideBarView.as_view(), name="project-sidebar"),
    path("task-sidebar/", TaskSideBarView.as_view(), name="task-sidebar"),
]

# --- Employees --------------------------------------------------------------
employee_urls = [
    path("employees/", EmployeeViewSet.as_view(), name="employees"),
    path("employees/<int:pk>/", EmployeeViewSet.as_view(), name="employee"),
    path("employee-profile/", EmployeeProfileViewSet.as_view(), name="employee-profile"),
    path("employee-profile/<int:pk>/", EmployeeProfileViewSet.as_view(), name="employee-profile-detail"),
    path("current-user-profile/", CurrentEmployeeView.as_view(), name="current-user-profile"),
    path("reporting-employees/", EmployeeReportingDropDown.as_view(), name="reporting-employee"),
    path("Employee-Details-views/<int:pk>/", EmployeeFormViews.as_view(), name="employee-details-view"),
    path("employee-bank-details/", EmployeeBankDetailsView.as_view(), name="employee-bank-details"),
    path("employee-bank-details/<int:pk>/", EmployeeBankDetailsView.as_view(), name="employee-bank-detail"),
    path("employee-nominee-details/", NomineeDetailsView.as_view(), name="employee-nominee-details"),
    path("employee-nominee-details/<int:pk>/", NomineeDetailsView.as_view(), name="employee-nominee-detail"),
    path("employee-documents/", EmployeeDocumentUploadView.as_view(), name="employee-documents"),
    path("employee-documents/<int:pk>/", EmployeeDocumentUploadView.as_view(), name="employee-document"),
    path("employee-emergency-details/", EmployeeEmergencyContactView.as_view(), name="employee-emergency-details"),
    path("employee-emergency-details/<int:pk>/", EmployeeEmergencyContactView.as_view(), name="employee-emergency-detail"),
    path("upload-profile-picture/", ProfileImageUploadView.as_view(), name="upload-profile-picture"),
    path("upload-company-logo/", ProfileImageUploadView.as_view(), name="upload-company-logo"),
    path("download-employee-report/", EmployeePDFReportView.as_view(), name="download-employee-report"),
    path("employee-dropdown/", EmployeeDropDownView.as_view(), name="employee-dropdown"),
    path("get_user_avatar/<int:pk>/", get_user_avatar, name="member-profile"),
]

# --- Roles ------------------------------------------------------------------
role_urls = [
    path("roles/", RoleViews.as_view(), name="roles"),
    path("roles/<int:pk>/", RoleViews.as_view(), name="role-detail"),
]

# --- Leave management -------------------------------------------------------
leave_urls = [
    path("leave-types/", LeaveTypeAPIView.as_view(), name="leave-types"),
    path("leave-types/<int:pk>/", LeaveTypeAPIView.as_view(), name="leave-type-detail"),
    path("leave-requests/", LeaveRequestViewSet.as_view(), name="leave-requests"),
    path("leave-requests/<int:pk>/", LeaveRequestViewSet.as_view(), name="leave-request-detail"),
    path("leave-requests-deatails/", EmployeeLeaveRequestView.as_view(), name="employee-leave-requests"),
    path("leave-balance-deatails/", EmployeeLeaveSummaryView.as_view(), name="leave-balance-details"),
]

# --- Attendance, holidays & events ------------------------------------------
calendar_urls = [
    path("attendance/", AttendanceView.as_view(), name="attendance"),
    path("holidays/", HolidaysViewset.as_view(), name="holidays"),
    path("holidays/<int:pk>/", HolidaysViewset.as_view(), name="holiday-detail"),
    path("events/", EventViewSet.as_view(), name="events"),
]

# --- Projects, bugs & tasks -------------------------------------------------
project_urls = [
    path("project-management/", ProjectManagement.as_view(), name="project-management"),
    path("project-management/<int:pk>/", ProjectManagement.as_view(), name="project-management-detail"),
    path("project-dropdown/", ProjectDropDownView.as_view(), name="project-dropdown"),
    path("bugs-reportes/", BugsReportsA.as_view(), name="bug-reports"),
    path("bugs-reportes/<int:pk>/", BugsReportsA.as_view(), name="bug-report-detail"),
    path("task-management/", TaskManagementViews.as_view(), name="task-management"),
    path("task-management/<int:pk>/", TaskManagementViews.as_view(), name="task-management-detail"),
    path("tracking-employee-task/", TaskTrackingViews.as_view(), name="tracking-employee-task"),
    path("task-tags/", TagListCreateView.as_view(), name="tag-list-create"),
    path("task-tags/<int:pk>/", TagListCreateView.as_view(), name="tag-detail"),
]

# --- Kanban board -----------------------------------------------------------
kanban_urls = [
    path("kanban-columns/", KanbanColumnViews.as_view(), name="kanban-columns"),
    path("kanban-columns/move/", KanbanColumnMoveView.as_view(), name="kanban-column-move"),
    path("kanban-columns/<int:pk>/", KanbanColumnViews.as_view(), name="kanban-column"),
    path("kanban-tasks/", KanbanTasksViews.as_view(), name="kanban-tasks"),
    path("kanban-tasks/project/<int:project_id>/", KanbanTasksViews.as_view(), name="kanban-tasks-by-project"),
    path("kanban-tasks/task/<int:task_id>/", KanbanTasksViews.as_view(), name="kanban-task"),
    path("kanban-tasks/column/<int:column_id>/", KanbanTasksViews.as_view(), name="kanban-tasks-by-column"),
]

# --- Notifications ----------------------------------------------------------
notification_urls = [
    path("notifications/", NotificationView.as_view(), name="notifications"),
    path("notifications/unread/", UnreadNotificationView.as_view(), name="notifications-unread"),
    path("notifications/<int:pk>/", NotificationView.as_view(), name="notification-detail"),
    path("notifications/<int:pk>/mark-read/", NotificationView.as_view(), name="notification-mark-read"),
]

# --- Files ------------------------------------------------------------------
file_urls = [
    path("pdf/media/<str:filename>/", get_pdf, name="get_pdf"),
    re_path(r"^pdf/media/(?P<filename>.+)$", get_pdf, name="get_pdf"),
]

urlpatterns = (
    auth_urls
    + dashboard_urls
    + employee_urls
    + role_urls
    + leave_urls
    + calendar_urls
    + project_urls
    + kanban_urls
    + notification_urls
    + file_urls
)
