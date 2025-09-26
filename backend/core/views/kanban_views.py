from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from core.models import Company, Project, Employee, Bug, Notification, KanbanColumn
from core.serializers import EmployeeProjectSerializer, ProjectSerializer, BugSerializer, KanbanColumnSerializer
from django.contrib.auth import get_user_model
from django.db.models.functions import Concat
from django.db.models import Q, Avg, Max, F, Value, CharField
from core.utils.pagination import CustomPagination
from core.utils.filter_utils import apply_common_filters
from django.db import transaction
from core.utils.kafka_producer import send_to_kafka  
User = get_user_model()



class KanbanColumnViews(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        user = request.user
        try:
            if pk:  # filter by project id
                columns = KanbanColumn.objects.filter(project_id=pk, active=True).order_by("position")
            else:   # return all active columns
                columns = KanbanColumn.objects.filter(active=True).order_by("position")

            serializer = KanbanColumnSerializer(columns, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            print("Error retrieving kanban columns:", str(e))
            return Response(
                {"error": "Unable to fetch Kanban columns"},
                status=status.HTTP_400_BAD_REQUEST
            )

    def post(self, request, *args, **kwargs):
        user = request.user
        company_id = None

        # Determine user type and company
        if getattr(user, "is_employee", False):
            try:
                employee_data = Employee.objects.get(company_email=user.email)
                role_id = employee_data.role_id
                company_id = employee_data.company_id

                # Only role_id 1 allowed to create
                if role_id != 1:
                    return Response({"detail": "Unauthorized - insufficient role"}, status=status.HTTP_403_FORBIDDEN)
            except Employee.DoesNotExist:
                return Response({"detail": "Employee data not found"}, status=status.HTTP_404_NOT_FOUND)

        elif getattr(user, "is_company", False):
            try:
                company_data = Company.objects.get(email=user.email)
                company_id = company_data.id
            except Company.DoesNotExist:
                return Response({"detail": "Company data not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({"detail": "Unauthorized user type"}, status=status.HTTP_403_FORBIDDEN)

        try:
            data = request.data.copy()
            data["created_by"] = user.id
            data["company"] = company_id

            project_id = data.get("project")
            column_name = data.get("column_name")

            # Prevent duplicate column names within the same project
            if project_id and column_name:
                exists = KanbanColumn.objects.filter(
                    project_id=project_id,
                    column_name__iexact=column_name.strip(),
                    active=True
                ).exists()
                if exists:
                    return Response(
                        {"detail": f"Column '{column_name}' already exists for this project."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

            # Determine next position
            max_position_column = KanbanColumn.objects.filter(
                project_id=project_id,
                active=True
            ).order_by('-position').first()
            next_position = (max_position_column.position + 1) if max_position_column and max_position_column.position is not None else 0
            data['position'] = next_position

            serializer = KanbanColumnSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            print("Error creating kanban column:", str(e))
            return Response(
                {"error": "Unable to create Kanban column", "details": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    def put(self, request, pk=None, *args, **kwargs):
        """
        Update an existing Kanban column.
        Only employees with role_id 1 or 2 or company users can update.
        Company users can only update columns belonging to their company.
        """
        if not pk:
            return Response({"detail": "Column ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            column = KanbanColumn.objects.get(id=pk, active=True)
        except KanbanColumn.DoesNotExist:
            return Response({"detail": "Column not found"}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        company_id = None
        role_id = None

        # Determine user type and permissions
        if getattr(user, "is_employee", False):
            try:
                employee_data = Employee.objects.get(company_email=user.email)
                role_id = employee_data.role_id
                company_id = employee_data.company_id
                if role_id not in [1, 2]:
                    return Response({"detail": "Unauthorized role for this action."},
                                    status=status.HTTP_403_FORBIDDEN)
            except Employee.DoesNotExist:
                return Response({"detail": "Employee data not found."}, status=status.HTTP_404_NOT_FOUND)

        elif getattr(user, "is_company", False):
            try:
                company_data = Company.objects.get(email=user.email)
                company_id = company_data.id
            except Company.DoesNotExist:
                return Response({"detail": "Company data not found."}, status=status.HTTP_404_NOT_FOUND)

            # Ensure company users can only update their own company's columns
            if column.company.id != company_id:
                return Response({"detail": "Unauthorized - cannot update column of another company"},
                                status=status.HTTP_403_FORBIDDEN)
        else:
            return Response({"detail": "Unauthorized user type"}, status=status.HTTP_403_FORBIDDEN)

        try:
            new_name = request.data.get("column_name")
            project_id = column.project.id

            # Prevent duplicate column names in the same project
            if new_name and KanbanColumn.objects.filter(
                project_id=project_id,
                column_name__iexact=new_name.strip(),
                active=True
            ).exclude(id=pk).exists():
                return Response({"detail": f"Column '{new_name}' already exists in this project."},
                                status=status.HTTP_400_BAD_REQUEST)

            # Update the column
            column.column_name = new_name
            column.save()

            serializer = KanbanColumnSerializer(column)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            print("Error updating kanban column:", str(e))
            return Response({"error": "Unable to update Kanban column", "details": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        



    def delete(self, request, pk=None, *args, **kwargs):
        """
        Delete a Kanban column.
        Only employees with role_id 1 or 2 or company users can delete.
        Company users can only delete their own company's columns.
        """
        if not pk:
            return Response({"detail": "Column ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            column = KanbanColumn.objects.get(id=pk, active=True)
        except KanbanColumn.DoesNotExist:
            return Response({"detail": "Column not found"}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        company_id = None
        role_id = None

        # Determine user type and permissions
        if getattr(user, "is_employee", False):
            try:
                employee_data = Employee.objects.get(company_email=user.email)
                role_id = employee_data.role_id
                company_id = employee_data.company_id

                if role_id not in [1, 2]:  # Only role_id 1 or 2 can delete
                    return Response({"detail": "Unauthorized role for this action."},
                                    status=status.HTTP_403_FORBIDDEN)
            except Employee.DoesNotExist:
                return Response({"detail": "Employee data not found."}, status=status.HTTP_404_NOT_FOUND)

        elif getattr(user, "is_company", False):
            try:
                company_data = Company.objects.get(email=user.email)
                company_id = company_data.id
            except Company.DoesNotExist:
                return Response({"detail": "Company data not found."}, status=status.HTTP_404_NOT_FOUND)

            # Company can delete only its own columns
            if column.company.id != company_id:
                return Response({"detail": "Unauthorized - cannot delete column of another company"},
                                status=status.HTTP_403_FORBIDDEN)
        else:
            return Response({"detail": "Unauthorized user type"}, status=status.HTTP_403_FORBIDDEN)

        try:
            # Soft delete: mark column as inactive
            column.active = False
            column.save()

            return Response({"detail": f"Column '{column.column_name}' deleted successfully."},
                            status=status.HTTP_200_OK)

        except Exception as e:
            print("Error deleting kanban column:", str(e))
            return Response({"error": "Unable to delete Kanban column", "details": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)


    


class KanbanColumnMoveView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        """
        Move/reorder columns.
        Payload: { "columns": [ { "id": column_id, "position": new_position }, ... ] }
        """
        user = request.user
        columns_payload = request.data.get("columns", [])
        print('columns_payload ==<<<>>', columns_payload)

        if not columns_payload:
            return Response({"detail": "No columns provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Optional: Permission check
        if getattr(user, "is_employee", False):
            try:
                employee = Employee.objects.get(company_email=user.email)
                if employee.role_id not in [1, 2]:
                    return Response({"detail": "Unauthorized role for this action"}, status=status.HTTP_403_FORBIDDEN)
            except Employee.DoesNotExist:
                return Response({"detail": "Employee data not found"}, status=status.HTTP_404_NOT_FOUND)
        elif getattr(user, "is_company", False):
            pass  # company users allowed
        else:
            return Response({"detail": "Unauthorized user type"}, status=status.HTTP_403_FORBIDDEN)

        try:
            for item in columns_payload:
                KanbanColumn.objects.filter(id=item["id"], active=True).update(position=item["position"])
            return Response({"detail": "Columns reordered successfully"}, status=status.HTTP_200_OK)
        except Exception as e:
            print("Error reordering columns:", str(e))
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)