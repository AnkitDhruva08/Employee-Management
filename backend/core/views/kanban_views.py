from rest_framework.views import APIView
from django.db import transaction
import uuid
from django.utils import timezone
from rest_framework.response import Response
from django.forms.models import model_to_dict
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db import DatabaseError
from core.models import Company, Project, Employee, Bug, Notification, KanbanColumn, KanbanTask
from core.serializers import EmployeeProjectSerializer, ProjectSerializer, BugSerializer, KanbanColumnSerializer, KanbanTaskSerializer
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


    

# classs for move column from their possition
class KanbanColumnMoveView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        """
        Move/reorder columns.
        Payload: { 
            "columns": [ 
                { "id": column_id, "position": new_position }, ... 
            ] 
        }
        """
        user = request.user
        columns_payload = request.data.get("columns", [])
        print("columns_payload ==<<<>>", columns_payload)

        if not columns_payload:
            return Response({"detail": "No columns provided"}, status=status.HTTP_400_BAD_REQUEST)

        # ✅ Optional: Permission check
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
            # Build final updated positions + movement payload
            movement_payload = []
            updated_payload = []

            for item in columns_payload:
                col_id = item["id"]
                new_pos = item["position"]

                column = KanbanColumn.objects.filter(id=col_id, active=True).first()
                if not column:
                    continue

                old_pos = column.position
                if old_pos != new_pos:
                    movement_payload.append({
                        "id": col_id,
                        "from_position": old_pos,
                        "to_position": new_pos
                    })

                # ✅ Update DB
                column.position = new_pos
                column.save(update_fields=["position"])

                updated_payload.append({"id": col_id, "position": new_pos})

            return Response({
                "detail": "Columns reordered successfully",
                "updated_payload": updated_payload,
                "movement_payload": movement_payload
            }, status=status.HTTP_200_OK)

        except Exception as e:
            print("Error reordering columns:", str(e))
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



# kanban task views
class KanbanTasksViews(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id=None, column_id=None, task_id=None, *args, **kwargs):
        """
        Fetch Kanban tasks with filters.
        """
        try:
            # Start with active tasks
            tasks = KanbanTask.objects.filter(is_active=True)
            
            # Print for debugging
            print('📊 Query Params:', dict(request.query_params))
            print('📋 GET Params:', dict(request.GET))
            
            # Apply common filters BEFORE project filter
            tasks = apply_common_filters(tasks, request)
            
            print('✅ Tasks after filter:', tasks.count(), 'tasks')

            # Validate and apply project filter
            if project_id:
                if not Project.objects.filter(id=project_id).exists():
                    return Response(
                        {"detail": f"Project with id {project_id} not found."},
                        status=status.HTTP_404_NOT_FOUND,
                    )
                tasks = tasks.filter(project_id=project_id)

            # Apply column filter if provided
            if column_id:
                if not KanbanColumn.objects.filter(id=column_id, is_active=True).exists():
                    return Response(
                        {"detail": f"Column with id {column_id} not found or inactive."},
                        status=status.HTTP_404_NOT_FOUND,
                    )
                tasks = tasks.filter(column_id=column_id)

            # Apply task filter if provided
            if task_id:
                task = tasks.filter(id=task_id).first()
                if not task:
                    return Response(
                        {"detail": f"Task with id {task_id} not found or inactive."},
                        status=status.HTTP_404_NOT_FOUND,
                    )
                serializer = KanbanTaskSerializer(task)
                return Response(serializer.data, status=status.HTTP_200_OK)

            # Serialize and return all tasks
            serializer = KanbanTaskSerializer(tasks, many=True)
            print(f'📤 Returning {len(serializer.data)} tasks')
            return Response(serializer.data, status=status.HTTP_200_OK)

        except DatabaseError as db_err:
            print(f'❌ Database Error: {str(db_err)}')
            return Response(
                {"error": f"Database error: {str(db_err)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except Exception as e:
            print(f'❌ Unexpected Error: {str(e)}')
            import traceback
            traceback.print_exc()
            return Response(
                {"error": f"Unexpected error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        

    def post(self, request):
        """
        Create a new Kanban task.
        Permissions:
        - Employee with role_id=1
        - Company user
        """
        user = request.user
        company_id = None

        # Determine user type and company
        if getattr(user, "is_employee", False):
            try:
                employee_data = Employee.objects.get(company_email=user.email)
                role_id = employee_data.role_id
                company_id = employee_data.company_id

                if role_id != 1:
                    return Response(
                        {"detail": "Unauthorized - insufficient role"},
                        status=status.HTTP_403_FORBIDDEN
                    )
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

            serializer = KanbanTaskSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response(
                {"error": f"Failed to create task: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        

    def put(self, request, task_id=None):
        """
        Update an existing Kanban task, including assignees, priority, and comments.
        """

        if not task_id:
            return Response({"detail": "Task ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            task = KanbanTask.objects.filter(id=task_id, is_active=True).first()
            if not task:
                return Response({"detail": f"Task with ID {task_id} not found."}, status=status.HTTP_404_NOT_FOUND)

            user = request.user
            company_id = None

            # Permission check
            if getattr(user, "is_employee", False):
                try:
                    employee_data = Employee.objects.get(company_email=user.email)
                    role_id = employee_data.role_id
                    company_id = employee_data.company_id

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

            data = request.data.copy()
            data["company"] = company_id
            data["updated_by"] = user.id

            # Validate status/column
            if "status" in data and "column_id" in data:
                column_id = data["column_id"]
                if not KanbanColumn.objects.filter(id=column_id, active=True).exists():
                    return Response({"detail": f"Column with ID {column_id} not found or inactive."}, status=status.HTTP_404_NOT_FOUND)
                data["column"] = column_id

            # Validate description
            if "description" in data and not data["description"].strip():
                return Response({"detail": "Description cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)

            # Validate priority
            if "priority" in data:
                valid_priorities = ["low", "medium", "high"]
                if data["priority"] not in valid_priorities:
                    return Response({"detail": f"Invalid priority. Must be one of: {', '.join(valid_priorities)}."}, status=status.HTTP_400_BAD_REQUEST)

            # Validate assignee IDs
            assignee_ids = data.get("assignee")
            if assignee_ids is not None:
                if not isinstance(assignee_ids, list):
                    return Response({"detail": "Assignee must be a list of employee IDs."}, status=status.HTTP_400_BAD_REQUEST)

            # Validate comments (JSON array)
            new_comments = data.get("comments")
            print('new_comments ==<<<<>>>', new_comments)
            if new_comments is not None:
                if not isinstance(new_comments, list):
                    return Response({"detail": "Comments must be a JSON array."}, status=status.HTTP_400_BAD_REQUEST)

                existing_comments = task.comments if task.comments else []

                for comment in new_comments:
                    # If comment has "id", it's a reply to an existing comment
                    if "id" in comment:
                        parent_comment = next((c for c in existing_comments if c["id"] == comment["id"]), None)
                        if parent_comment:
                            reply_obj = {
                                "id": str(uuid.uuid4()),
                                "text": comment.get("text", ""),
                                "user_name": getattr(user, "username", str(user.id)),
                                "timestamp": timezone.now().isoformat()
                            }
                            parent_comment.setdefault("replies", []).append(reply_obj)
                    else:  # New comment
                        comment_obj = {
                            "id": str(uuid.uuid4()),
                            "text": comment.get("text", ""),
                            "user_name": getattr(user, "username", str(user.id)),
                            "timestamp": timezone.now().isoformat(),
                            "replies": []
                        }
                        existing_comments.append(comment_obj)

                data["comments"] = existing_comments
            
            

            # # Validate tags (JSON array)
            # tags = data.get("tags")
            # if tags is not None:
            #     if not isinstance(tags, list):
            #         return Response({"detail": "Tags must be a JSON array."}, status=status.HTTP_400_BAD_REQUEST)

            # Update task atomically
            with transaction.atomic():
                serializer = KanbanTaskSerializer(task, data=data, partial=True)
                if serializer.is_valid():
                    serializer.save()

                    # Update ManyToMany assignees if provided
                    if assignee_ids is not None:
                        employees = Employee.objects.filter(id__in=assignee_ids)
                        task.assignee.set(employees)

                    return Response(serializer.data, status=status.HTTP_200_OK)
                else:
                    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except DatabaseError as db_err:
            return Response({"error": f"Database error: {str(db_err)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        except Exception as e:
            return Response({"error": f"Unexpected error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        

    def delete(self, request, task_id=None):
        """
        Delete a Kanban task (soft delete by marking inactive).
        Permissions:
        - Employee with role_id in [1, 2]
        - Company user
        """
        if not task_id:
            return Response({"detail": "Task ID is required."}, status=status.HTTP_400_BAD_REQUEST)
        
        print('task ID for Delete ==<<<>>', task_id)

        try:
            task = KanbanTask.objects.filter(id=task_id, is_active=True).first()
            if not task:
                return Response(
                    {"detail": f"Task with ID {task_id} not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            user = request.user
            company_id = None

            # Permission check
            if getattr(user, "is_employee", False):
                try:
                    employee_data = Employee.objects.get(company_email=user.email)
                    role_id = employee_data.role_id
                    company_id = employee_data.company_id
                    if role_id not in [1, 2]:   # ✅ allow both 1 & 2
                        return Response(
                            {"detail": "Unauthorized - insufficient role"},
                            status=status.HTTP_403_FORBIDDEN
                        )
                except Employee.DoesNotExist:
                    return Response(
                        {"detail": "Employee data not found"},
                        status=status.HTTP_404_NOT_FOUND
                    )
            elif getattr(user, "is_company", False):
                try:
                    company_data = Company.objects.get(email=user.email)
                    company_id = company_data.id
                except Company.DoesNotExist:
                    return Response(
                        {"detail": "Company data not found"},
                        status=status.HTTP_404_NOT_FOUND
                    )
            else:
                return Response(
                    {"detail": "Unauthorized user type"},
                    status=status.HTTP_403_FORBIDDEN
                )

            # ✅ Soft delete
            task.is_active = False
            task.save()
            return Response(
                {"detail": f"Task with ID {task_id} deleted successfully."},
                status=status.HTTP_200_OK
            )
        
        except DatabaseError as db_err:
            return Response(
                {"error": f"Database error: {str(db_err)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            return Response(
                {"error": f"Unexpected error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

