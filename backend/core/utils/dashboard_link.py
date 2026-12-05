from rest_framework.response import Response
from rest_framework import status
from core.models import CompanyDashboardLink, HrDashboardLink, AdminDashboardLink, EmployeeDashboardLink, ProjectSideBar, TaskSideBar, Company, Employee, Event, LeaveRequest

from core.serializers import (
    CompanyDashboardLinkSerializer, HrDashboardLinkSerializer, AdminDashboardLinkSerializer,
    EmployeeDashboardLinkSerializer, ProjectSidebarSerializer, TaskSidebarSerializer
)
from core.utils.utils import is_profile_complete
from datetime import date
import traceback


from core.models import Project, Task
import logging

logger = logging.getLogger(__name__)


def get_common_dashboard_data(company_id):
    total_employees = Employee.objects.filter(company_id=company_id).count()
    total_leave_requests = LeaveRequest.objects.filter(employee__company_id=company_id).count()
    upcoming_events = Event.objects.filter(company_id=company_id, date__gte=date.today()).values('title', 'date')
    total_projects = Project.objects.filter(company_id=company_id, active=True).count()
    total_tasks = Task.objects.filter(company_id=company_id, active=True).count()

    return {
        "total_employees": total_employees,
        "total_leave_requests": total_leave_requests,
        "upcoming_events": list(upcoming_events),
        "total_projects": total_projects,
        "total_tasks": total_tasks,
    }



def dashboard_links(role_id, is_company, email, is_superuser):
    try:
        data = {}

        # Fetch the active project sidebar record directly
        project_link_obj = ProjectSideBar.objects.filter(active=True).order_by("id").first()
        
        # Fallback values if the table is empty
        project_path = project_link_obj.path if project_link_obj else "/projects"
        project_icon = project_link_obj.icons if project_link_obj else "FaProjectDiagram"
        project_name = project_link_obj.name if project_link_obj else "Projects"

        # Determine company object (if applicable)
        company_obj = None
        employee_obj = None
        if not is_superuser:
            if is_company:
                company_obj = Company.objects.filter(email=email).first()
            else:
                employee_obj = Employee.objects.filter(company_email=email).first()
                if employee_obj:
                    company_obj = employee_obj.company

        # Fetch Kanban projects based on role
        kanban_projects = []
        if is_superuser:
            projects = Project.objects.filter(active=True).order_by("id")
        elif is_company or role_id in [1, 2]:  # Company admin or HR
            projects = Project.objects.filter(active=True, company_id=company_obj.id).order_by("id")
        else:  # Employee
            projects = Project.objects.filter(active=True, assigned_to=employee_obj).order_by("id") if employee_obj else []

        kanban_projects = [
            {
                "id": project.id,
                "name": project.project_name,
                "path": f"/kanban-board/{project.id}",
                "type": "kanban"
            }
            for project in projects
        ]

        # ----------------------------------------------------
        # 1. SUPERUSER FLOW
        # ----------------------------------------------------
        if is_superuser:
            dashboard_links = CompanyDashboardLink.objects.filter(active=True).order_by("id")
            serializer = CompanyDashboardLinkSerializer(dashboard_links, many=True)

            companies = Company.objects.all()
            company_data = [
                {
                    "company_id": company.id,
                    "company_name": company.company_name,
                    "team_size": Employee.objects.filter(company=company).count(),
                    "email": company.email
                }
                for company in companies
            ]

            # Flattened Projects structure with a direct path link
            combined_sidebar = serializer.data + [
                {"name": "Kanban Boards", "icons": "FaTrello", "submenu": kanban_projects},
                {"name": project_name, "icons": project_icon, "path": project_path},
            ]

            data.update({
                "dashboard_links": serializer.data,
                "sidebar": combined_sidebar,
                "kanban_projects": kanban_projects,
                "total_employees": Employee.objects.count(),
                "total_leave_requests": LeaveRequest.objects.count(),
                "upcoming_events": list(Event.objects.filter(date__gte=date.today()).values('title', 'date')),
                "companies": company_data,
                "is_superuser": True
            })
            return Response(data, status=status.HTTP_200_OK)

        # ----------------------------------------------------
        # 2. COMPANY ADMIN OR HR FLOW
        # ----------------------------------------------------
        elif is_company or role_id in [1, 2]:  
            company_id = company_obj.id
            common_data = get_common_dashboard_data(company_id)

            if role_id == 1:
                dashboard_links = AdminDashboardLink.objects.filter(active=True).order_by("id")
                serializer = AdminDashboardLinkSerializer(dashboard_links, many=True)
            else:
                dashboard_links = CompanyDashboardLink.objects.filter(active=True).order_by("id")
                serializer = CompanyDashboardLinkSerializer(dashboard_links, many=True)

            # Flattened Projects structure with a direct path link
            combined_sidebar = serializer.data + [
                {"name": "Kanban Boards", "icons": "FaTrello", "submenu": kanban_projects},
                {"name": project_name, "icons": project_icon, "path": project_path},
            ]

            data.update({
                "dashboard_links": serializer.data,
                "sidebar": combined_sidebar,
                "kanban_projects": kanban_projects,
                "total_employees": common_data["total_employees"],
                "total_leave_requests": common_data["total_leave_requests"],
                "upcoming_events": common_data["upcoming_events"],
                "total_projects": common_data["total_projects"],
                "total_tasks": common_data["total_tasks"],
            })
            return Response(data, status=status.HTTP_200_OK)

        # ----------------------------------------------------
        # 3. EMPLOYEE FLOW
        # ----------------------------------------------------
        elif role_id == 3:
            if not employee_obj:
                return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

            employee_id = employee_obj.id
            company_id = employee_obj.company_id
            result = is_profile_complete(employee_id)

            dashboard_links = EmployeeDashboardLink.objects.filter(active=True).order_by("id")

            if not isinstance(result, dict) or 'is_complete' not in result:
                return Response({'error': 'Unexpected response from is_profile_complete'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            is_complete = result.get('is_complete', True)
            message = result.get('message', "")
            missing_sections = result.get('missing_sections', [])

            if not is_complete:
                restricted_titles = ["Leave", "Holiday Calendar", "Payslips", "Attendance Overview", "Projects", "Tasks", "Kanban Boards"]
                dashboard_links = dashboard_links.exclude(name__in=restricted_titles)
                kanban_projects = []  

            serializer = EmployeeDashboardLinkSerializer(dashboard_links, many=True)

            combined_sidebar = serializer.data
            if is_complete:
                # Append Projects as a flat direct link if the profile is complete
                combined_sidebar += [
                    {"name": "Kanban Boards", "icons": "FaTrello", "submenu": kanban_projects},
                    {"name": project_name, "icons": project_icon, "path": project_path},
                ]

            return Response({
                "success": True,
                "is_complete": is_complete,
                "message": message,
                "missing_sections": missing_sections,
                "dashboard_links": serializer.data,
                "sidebar": combined_sidebar,
                "kanban_projects": kanban_projects
            }, status=status.HTTP_200_OK)

        return Response({"error": "Invalid role_id or access"}, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        logger.error("%s %s", "Exception in dashboard_links:", traceback.format_exc())
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)