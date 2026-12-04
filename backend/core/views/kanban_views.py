from rest_framework.views import APIView
from django.db import transaction
import uuid
from django.utils import timezone
from rest_framework.response import Response
from django.forms.models import model_to_dict
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.core.paginator import Paginator, EmptyPage
from django.db import DatabaseError
from core.models import Company, Project, Employee, Bug, Notification, KanbanColumn, KanbanTask
from core.serializers import EmployeeProjectSerializer, ProjectSerializer, BugSerializer, KanbanColumnSerializer, KanbanTaskSerializer
from django.contrib.auth import get_user_model
from django.db.models.functions import Concat
from django.db.models import Q, Avg, Max, F, Value, CharField
from core.utils.pagination import CustomPagination
from core.utils.filter_utils import apply_common_filters
from django.db import transaction
from core.services.kafka import send_to_kafka
import logging

logger = logging.getLogger(__name__)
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
            logger.error("%s %s", "Error retrieving kanban columns:", str(e))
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
            logger.error("%s %s", "Error creating kanban column:", str(e))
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
            logger.error("%s %s", "Error updating kanban column:", str(e))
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
            logger.error("%s %s", "Error deleting kanban column:", str(e))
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
        logger.debug("%s %s", "columns_payload ==<<<>>", columns_payload)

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
            logger.error("%s %s", "Error reordering columns:", str(e))
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



# kanban task views
class KanbanTasksViews(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id=None, column_id=None, task_id=None, *args, **kwargs):
        """
        Fetch Kanban tasks with filters, role-based access, and pagination.
        """
        try:
            user = request.user
            tasks = KanbanTask.objects.filter(is_active=True)
            company_id = None
            employee_data = None

            # 🔍 Identify user type and access
            if getattr(user, "is_company", False):
                company_data = Company.objects.filter(email=user.email).first()
                if not company_data:
                    return Response({"detail": "Company data not found."}, status=status.HTTP_404_NOT_FOUND)
                company_id = company_data.id
                tasks = tasks.filter(company_id=company_id)

            elif getattr(user, "is_employee", False):
                employee_data = Employee.objects.filter(company_email=user.email).first()
                if not employee_data:
                    return Response({"detail": "Employee data not found."}, status=status.HTTP_404_NOT_FOUND)
                company_id = employee_data.company_id

                if employee_data.role_id in [1, 2]:  # Admin/Manager
                    tasks = tasks.filter(company_id=company_id)
                elif employee_data.role_id == 3:  # Regular employee
                    tasks = tasks.filter(company_id=company_id, assignee__in=[employee_data])
                else:
                    return Response({"detail": "Unauthorized role."}, status=status.HTTP_403_FORBIDDEN)
            else:
                return Response({"detail": "Unauthorized user type."}, status=status.HTTP_403_FORBIDDEN)

            # Apply filters
            logger.debug("%s %s", '📊 Query Params:', dict(request.query_params))
            tasks = apply_common_filters(tasks, request)
            logger.debug("%s %s %s", '✅ Tasks after filter:', tasks.count(), 'tasks')

            # Project filter if provided
            if project_id:
                if not Project.objects.filter(id=project_id).exists():
                    return Response({"detail": f"Project with id {project_id} not found."}, status=status.HTTP_404_NOT_FOUND)
                tasks = tasks.filter(project_id=project_id)

            # Column filter if provided
            if column_id:
                if not KanbanColumn.objects.filter(id=column_id, is_active=True).exists():
                    return Response({"detail": f"Column with id {column_id} not found or inactive."}, status=status.HTTP_404_NOT_FOUND)
                tasks = tasks.filter(column_id=column_id)

            # Task ID filter
            if task_id:
                task = tasks.filter(id=task_id).first()
                if not task:
                    return Response({"detail": f"Task with id {task_id} not found or inaccessible."}, status=status.HTTP_404_NOT_FOUND)
                serializer = KanbanTaskSerializer(task)
                return Response(serializer.data, status=status.HTTP_200_OK)

            # 🔄 Pagination
            page = request.query_params.get('page', 1)
            page_size = request.query_params.get('page_size', 10)

            try:
                page = int(page)
                page_size = int(page_size)
            except ValueError:
                page, page_size = 1, 10

            if page < 1:
                page = 1
            if page_size not in [10, 25, 50, 100]:
                page_size = 10

            paginator = Paginator(tasks.distinct(), page_size)
            try:
                paginated_tasks = paginator.page(page)
            except EmptyPage:
                paginated_tasks = paginator.page(paginator.num_pages)

            serializer = KanbanTaskSerializer(paginated_tasks, many=True)
            response_data = {
                'count': paginator.count,
                'total_pages': paginator.num_pages,
                'current_page': page,
                'page_size': page_size,
                'results': serializer.data
            }

            logger.debug("%s %s", '📤 Returning data:', response_data)
            return Response(response_data, status=status.HTTP_200_OK)

        except DatabaseError as db_err:
            logger.error("%s", f'❌ Database Error: {str(db_err)}')
            return Response({"error": f"Database error: {str(db_err)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        except Exception as e:
            import traceback
            traceback.print_exc()
            logger.error("%s", f'❌ Unexpected Error: {str(e)}')
            return Response({"error": f"Unexpected error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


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
        

    # def put(self, request, task_id=None):
    #     """
    #     Update an existing Kanban task, including assignees, priority, and comments.
    #     """

    #     if not task_id:
    #         return Response({"detail": "Task ID is required."}, status=status.HTTP_400_BAD_REQUEST)

    #     try:
    #         task = KanbanTask.objects.filter(id=task_id, is_active=True).first()
    #         if not task:
    #             return Response({"detail": f"Task with ID {task_id} not found."}, status=status.HTTP_404_NOT_FOUND)

    #         user = request.user
    #         company_id = None

    #         # Permission check
    #         if getattr(user, "is_employee", False):
    #             try:
    #                 employee_data = Employee.objects.get(company_email=user.email)
    #                 role_id = employee_data.role_id
    #                 company_id = employee_data.company_id

    #                 if role_id != 1:
    #                     return Response({"detail": "Unauthorized - insufficient role"}, status=status.HTTP_403_FORBIDDEN)
    #             except Employee.DoesNotExist:
    #                 return Response({"detail": "Employee data not found"}, status=status.HTTP_404_NOT_FOUND)

    #         elif getattr(user, "is_company", False):
    #             try:
    #                 company_data = Company.objects.get(email=user.email)
    #                 company_id = company_data.id
    #             except Company.DoesNotExist:
    #                 return Response({"detail": "Company data not found"}, status=status.HTTP_404_NOT_FOUND)
    #         else:
    #             return Response({"detail": "Unauthorized user type"}, status=status.HTTP_403_FORBIDDEN)

    #         data = request.data.copy()
    #         data["company"] = company_id
    #         data["updated_by"] = user.id

    #         # Validate status/column
    #         if "status" in data and "column_id" in data:
    #             column_id = data["column_id"]
    #             if not KanbanColumn.objects.filter(id=column_id, active=True).exists():
    #                 return Response({"detail": f"Column with ID {column_id} not found or inactive."}, status=status.HTTP_404_NOT_FOUND)
    #             data["column"] = column_id

    #         # Validate description
    #         if "description" in data and not data["description"].strip():
    #             return Response({"detail": "Description cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)

    #         # Validate priority
    #         if "priority" in data:
    #             valid_priorities = ["low", "medium", "high"]
    #             if data["priority"] not in valid_priorities:
    #                 return Response({"detail": f"Invalid priority. Must be one of: {', '.join(valid_priorities)}."}, status=status.HTTP_400_BAD_REQUEST)

    #         # Validate assignee IDs
    #         assignee_ids = data.get("assignee")
    #         if assignee_ids is not None:
    #             if not isinstance(assignee_ids, list):
    #                 return Response({"detail": "Assignee must be a list of employee IDs."}, status=status.HTTP_400_BAD_REQUEST)

    #         # Validate comments (JSON array)
    #         new_comments = data.get("comments")
    #         print('new_comments ==<<<<>>>', new_comments)
    #         if new_comments is not None:
    #             if not isinstance(new_comments, list):
    #                 return Response({"detail": "Comments must be a JSON array."}, status=status.HTTP_400_BAD_REQUEST)

    #             existing_comments = task.comments if task.comments else []

    #             for comment in new_comments:
    #                 # If comment has "id", it's a reply to an existing comment
    #                 if "id" in comment:
    #                     parent_comment = next((c for c in existing_comments if c["id"] == comment["id"]), None)
    #                     if parent_comment:
    #                         reply_obj = {
    #                             "id": str(uuid.uuid4()),
    #                             "text": comment.get("text", ""),
    #                             "user_name": getattr(user, "username", str(user.id)),
    #                             "timestamp": timezone.now().isoformat()
    #                         }
    #                         parent_comment.setdefault("replies", []).append(reply_obj)
    #                 else:  # New comment
    #                     comment_obj = {
    #                         "id": str(uuid.uuid4()),
    #                         "text": comment.get("text", ""),
    #                         "user_name": getattr(user, "username", str(user.id)),
    #                         "timestamp": timezone.now().isoformat(),
    #                         "replies": []
    #                     }
    #                     existing_comments.append(comment_obj)

    #             data["comments"] = existing_comments
            
            

    #         # # Validate tags (JSON array)
    #         # tags = data.get("tags")
    #         # if tags is not None:
    #         #     if not isinstance(tags, list):
    #         #         return Response({"detail": "Tags must be a JSON array."}, status=status.HTTP_400_BAD_REQUEST)

    #         # Update task atomically
    #         with transaction.atomic():
    #             serializer = KanbanTaskSerializer(task, data=data, partial=True)
    #             if serializer.is_valid():
    #                 serializer.save()

    #                 # Update ManyToMany assignees if provided
    #                 if assignee_ids is not None:
    #                     employees = Employee.objects.filter(id__in=assignee_ids)
    #                     task.assignee.set(employees)

    #                 return Response(serializer.data, status=status.HTTP_200_OK)
    #             else:
    #                 return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    #     except DatabaseError as db_err:
    #         return Response({"error": f"Database error: {str(db_err)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    #     except Exception as e:
    #         return Response({"error": f"Unexpected error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

    def put(self, request, task_id=None):
        """
        Update an existing Kanban task and notify assigned members + admins.
        """
        if not task_id:
            return Response({"detail": "Task ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            task = KanbanTask.objects.filter(id=task_id, is_active=True).first()
            if not task:
                return Response({"detail": f"Task with ID {task_id} not found."}, status=status.HTTP_404_NOT_FOUND)

            user = request.user
            company_id = None

            # -------------------
            # Permission check
            # -------------------
            if getattr(user, "is_employee", False):
                try:
                    employee_data = Employee.objects.get(company_email=user.email)
                    role_id = employee_data.role_id
                    company_id = employee_data.company_id

                    # if role_id not in [1, 2]:
                    #     return Response({"detail": "Unauthorized - insufficient role"}, status=status.HTTP_403_FORBIDDEN)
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

            # -------------------
            # Column validation
            # -------------------
            if "status" in data and "column_id" in data:
                column_id = data["column_id"]
                if not KanbanColumn.objects.filter(id=column_id, active=True).exists():
                    return Response({"detail": f"Column with ID {column_id} not found or inactive."}, status=status.HTTP_404_NOT_FOUND)
                data["column"] = column_id

            # -------------------
            # Priority validation
            # -------------------
            if "priority" in data:
                valid_priorities = ["low", "medium", "high"]
                if data["priority"] not in valid_priorities:
                    return Response({"detail": f"Invalid priority. Must be one of: {', '.join(valid_priorities)}."}, status=status.HTTP_400_BAD_REQUEST)

            # -------------------
            # Assignee validation
            # -------------------
            assignee_ids = data.get("assignee")
            if assignee_ids is not None:
                if not isinstance(assignee_ids, list):
                    return Response({"detail": "Assignee must be a list of employee IDs."}, status=status.HTTP_400_BAD_REQUEST)

            # -------------------
            # Handle comments
            # -------------------
            new_comments = data.get("comments")
            if new_comments is not None:
                if not isinstance(new_comments, list):
                    return Response({"detail": "Comments must be a JSON array."}, status=status.HTTP_400_BAD_REQUEST)

                existing_comments = task.comments if task.comments else []

                for comment in new_comments:
                    if "id" in comment:  # reply
                        parent_comment = next((c for c in existing_comments if c["id"] == comment["id"]), None)
                        if parent_comment:
                            reply_obj = {
                                "id": str(uuid.uuid4()),
                                "text": comment.get("text", ""),
                                "user_name": getattr(user, "username", str(user.id)),
                                "timestamp": timezone.now().isoformat()
                            }
                            parent_comment.setdefault("replies", []).append(reply_obj)
                    else:  # new comment
                        comment_obj = {
                            "id": str(uuid.uuid4()),
                            "text": comment.get("text", ""),
                            "user_name": getattr(user, "username", str(user.id)),
                            "timestamp": timezone.now().isoformat(),
                            "replies": []
                        }
                        existing_comments.append(comment_obj)

                data["comments"] = existing_comments

            # -------------------
            # Update task
            # -------------------
            with transaction.atomic():
                serializer = KanbanTaskSerializer(task, data=data, partial=True)
                if not serializer.is_valid():
                    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

                updated_task = serializer.save()

                # Update assignees if provided
                new_assignees = []
                if assignee_ids is not None:
                    employees = Employee.objects.filter(id__in=assignee_ids)
                    updated_task.assignee.set(employees)
                    new_assignees = list(employees)

                # -------------------
                # Notification logic
                # -------------------

                # Identify all admin users (role_id 1 and 2)
                admin_employees = Employee.objects.filter(company_id=company_id, role_id__in=[1, 2])

                # Deduplicate users
                notify_users = set()
                for emp in new_assignees + list(admin_employees):
                    if emp.user:
                        notify_users.add(emp.user)

                # Messages
                message_for_assignment = f"You have been assigned to task: '{updated_task.title}' by {user.username}."
                message_for_update = f"Task '{updated_task.title}' was updated by {user.username}."
                comment_message = f"New comment added to task '{updated_task.title}' by {user.username}."

                # Notify assignees for assignment
                for emp in new_assignees:
                    if emp.user:
                        Notification.objects.create(
                            user=emp.user,
                            message=message_for_assignment,
                            notification_type="task",
                            url=f"/kanban-board/{updated_task.id}/"
                        )
                        send_to_kafka('notifications', {
                            "user_id": emp.user.id,
                            "message": message_for_assignment,
                            "type": "task",
                            "url": f"/kanban-board/{updated_task.project_id}/"
                        })

                # Notify admins for task update
                for admin_emp in admin_employees:
                    if admin_emp.user:
                        Notification.objects.create(
                            user=admin_emp.user,
                            message=message_for_update,
                            notification_type="task",
                            url=f"/kanban-board/{updated_task.project_id}/"
                        )
                        send_to_kafka('notifications', {
                            "user_id": admin_emp.user.id,
                            "message": message_for_update,
                            "type": "task",
                            "url": f"/kanban-board/{updated_task.project_id}/"
                        })

                # Notify all assignees + admins if comments added
                if new_comments:
                    for emp_user in notify_users:
                        Notification.objects.create(
                            user=emp_user,
                            message=comment_message,
                            notification_type="task",
                            url=f"/task-dashboard/{updated_task.id}/"
                        )
                        send_to_kafka('notifications', {
                            "user_id": emp_user.id,
                            "message": comment_message,
                            "type": "task",
                            "url": f"/task-dashboard/{updated_task.id}/"
                        })

                return Response(serializer.data, status=status.HTTP_200_OK)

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
        
        logger.debug("%s %s", 'task ID for Delete ==<<<>>', task_id)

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

