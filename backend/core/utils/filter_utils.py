from django.db.models.functions import ExtractMonth, ExtractYear
from django.db import models


def apply_common_filters(queryset, request):
    """
    Apply common filters to any queryset based on query parameters.
    
    Supported filters:
    - status: Filter by status field
    - priority: Filter by priority (high, medium, low)
    - search: Search in title and description
    - assignee: Filter by assigned user username
    - work_type: Filter by work type (Bug, Feature, Improvement)
    - label: Filter by label/tag
    - start_date: Filter records created on or after this date
    - end_date: Filter records created on or before this date
    - specific_date: Filter by exact date
    - month: Filter by month (1-12)
    - year: Filter by year
    - project_id: Filter by project
    - employee: Filter by employee/member
    - employee_id: Filter by attendance employee ID
    """
    
    # Status filter (column id)
    status_param = request.query_params.get("status")
    if status_param:
        try:
            status_id = int(status_param)
            queryset = queryset.filter(column_id=status_id)
        except ValueError:
            # If someone sends a non-integer, skip filter
            pass
    
    # Priority filter
    priority = request.query_params.get("priority")
    if priority:
        queryset = queryset.filter(priority__iexact=priority)
    
    # Search filter (title and description)
    search_param = request.query_params.get("search")
    if search_param:
        queryset = queryset.filter(
            models.Q(title__icontains=search_param) | 
            models.Q(description__icontains=search_param)
        )
    
    # Assignee filter (id)
    assignee_param = request.query_params.get("assignee")
    if assignee_param:
        if assignee_param == "unassigned":
            queryset = queryset.filter(assignee__isnull=True)
        else:
            queryset = queryset.filter(assignee__id=int(assignee_param))

    
    # Work Type filter
    work_type_param = request.query_params.get("work_type")
    if work_type_param:
        queryset = queryset.filter(work_type__iexact=work_type_param)
    
    # Label/Tag filter
    label_param = request.query_params.get("label")
    if label_param:
        queryset = queryset.filter(
            models.Q(label__iexact=label_param) | 
            models.Q(tags__name__iexact=label_param)
        ).distinct()
    
    # Date range filters
    start_date_param = request.query_params.get("start_date")
    if start_date_param:
        queryset = queryset.filter(created_at__date__gte=start_date_param)
    
    end_date_param = request.query_params.get("end_date")
    if end_date_param:
        queryset = queryset.filter(created_at__date__lte=end_date_param)
    
    specific_date = request.query_params.get("specific_date")
    if specific_date:
        queryset = queryset.filter(
            models.Q(date=specific_date) | models.Q(created_at__date=specific_date)
        )
    
    # Month filter
    month_param = request.query_params.get("month")
    if month_param:
        try:
            month_int = int(month_param)
            if 1 <= month_int <= 12:
                queryset = queryset.annotate(
                    month=ExtractMonth('created_at')
                ).filter(month=month_int)
        except ValueError:
            pass
    
    # Year filter
    year_param = request.query_params.get("year")
    if year_param:
        try:
            year_int = int(year_param)
            queryset = queryset.annotate(
                year=ExtractYear('created_at')
            ).filter(year=year_int)
        except ValueError:
            pass
    
    # Project filter
    project_id = request.query_params.get("project_id")
    if project_id:
        queryset = queryset.filter(project_id=project_id)
    
    # Employee/Member filter
    employee_id = request.query_params.get("employee")
    if employee_id:
        queryset = queryset.filter(
            models.Q(members__id=employee_id) | 
            models.Q(team_lead__id=employee_id) |
            models.Q(assignees__id=employee_id)
        ).distinct()
    
    # Attendance employee filter
    attendance_emp_id = request.query_params.get("employee_id")
    if attendance_emp_id:
        queryset = queryset.filter(employee_id=attendance_emp_id)
    
    # Tag/Status ID filter
    status_id = request.query_params.get("tag")
    if status_id:
        queryset = queryset.filter(status_id=status_id)
    
    # Specific day filter for attendance
    date_param = request.query_params.get("date")
    if date_param:
        queryset = queryset.filter(created_at__date=date_param)
    
    return queryset
