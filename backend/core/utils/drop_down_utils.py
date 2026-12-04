from core.models import Project
from core.serializers import ProjectDropdownSerializer, ProjectSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from core.models import Company, Project, Employee, Bug, Notification
from core.serializers import EmployeeProjectSerializer, ProjectSerializer, BugSerializer
from django.contrib.auth import get_user_model
from django.db.models.functions import Concat
from django.db.models import Q, Avg, Max, F, Value, CharField
from core.utils.pagination import CustomPagination
import logging

logger = logging.getLogger(__name__)


User = get_user_model()

class ProjectDropDownView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        user_data = User.objects.get(email=user.email)

        try:
            if user_data.is_employee:
                try:
                    employee = Employee.objects.get(company_email=user.email)
                except Employee.DoesNotExist:
                    # Employee record not found - return empty projects list instead of error
                    return Response({"projects": []}, status=status.HTTP_200_OK)

                company = Company.objects.get(id=employee.company_id)

            elif user_data.is_company:
                logger.debug("%s %s", 'is company', user_data.email)
                company = Company.objects.get(email=user_data.email)
                logger.debug("%s %s", 'company:', company)
            else:
                return Response({"error": "Unauthorized user type."}, status=status.HTTP_403_FORBIDDEN)

            # Fetch active projects - will be empty queryset if none
            projects = Project.objects.filter(company_id=company.id, active=True).order_by('project_name')
            serializer = ProjectDropdownSerializer(projects, many=True)
            return Response({"projects": serializer.data}, status=status.HTTP_200_OK)

        except Company.DoesNotExist:
            return Response({"error": "Company not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": "Unexpected error", "detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



class EmployeeDropDownView(APIView):
    """Active employees of the current user's company: [{id, name, email, designation}]."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.is_employee:
            employee = Employee.objects.filter(company_email=user.email).first()
            company_id = employee.company_id if employee else None
        elif user.is_company:
            company_id = Company.objects.filter(user=user).values_list("id", flat=True).first()
        else:
            return Response({"error": "Unauthorized user type."}, status=status.HTTP_403_FORBIDDEN)

        if not company_id:
            return Response({"employees": []}, status=status.HTTP_200_OK)

        employees = (
            Employee.objects.filter(company_id=company_id, active=True)
            .annotate(name=Concat("first_name", Value(" "), "last_name", output_field=CharField()))
            .values("id", "name", "company_email", "designation")
            .order_by("first_name")
        )
        return Response({"employees": list(employees)}, status=status.HTTP_200_OK)
