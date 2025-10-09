from django.db import models
from django.db.models.functions import ExtractMonth, ExtractYear

def apply_common_filters(queryset, request):
    """
    Apply common filters to KanbanTask queryset based on request query params.

    Supported filters:
    - column_id / status
    - priority
    - search (title/description)
    - assignee (FK)
    - work_type
    - label / tags (ManyToMany)
    - start_date / end_date (date range)
    - month / year
    - project_id
    - employee / employee_id (assigned employee)
    """

    # ------------------ Column / Status ------------------
    column_id = request.query_params.get("column_id") or request.query_params.get("status")
    if column_id:
        try:
            queryset = queryset.filter(column_id=int(column_id))
        except ValueError:
            pass

    # ------------------ Priority ------------------
    priority = request.query_params.get("priority")
    if priority:
        queryset = queryset.filter(priority__iexact=priority)

    # ------------------ Search ------------------
    search_param = request.query_params.get("search")
    if search_param:
        queryset = queryset.filter(
            models.Q(title__icontains=search_param) |
            models.Q(description__icontains=search_param)
        )

    # ------------------ Assignee (ForeignKey) ------------------
    assignee_param = request.query_params.get("assignee")
    if assignee_param:
        if assignee_param.lower() == "unassigned":
            queryset = queryset.filter(assignee__isnull=True)
        else:
            try:
                queryset = queryset.filter(assignee__id=int(assignee_param))
            except ValueError:
                pass

    # ------------------ Work type ------------------
    work_type = request.query_params.get("work_type")
    if work_type:
        queryset = queryset.filter(work_type__iexact=work_type)

    # ------------------ Label / Tag (ManyToMany) ------------------
    label = request.query_params.get("label")
    if label:
        queryset = queryset.filter(
            models.Q(label__iexact=label) | models.Q(tags__name__iexact=label)
        ).distinct()

    # ------------------ Date filtering ------------------
    start_date = request.query_params.get("start_date")
    end_date = request.query_params.get("end_date")
    if start_date and end_date:
        queryset = queryset.filter(created_at__date__range=[start_date, end_date])
    elif start_date:
        queryset = queryset.filter(created_at__date__gte=start_date)
    elif end_date:
        queryset = queryset.filter(created_at__date__lte=end_date)

    # ------------------ Month / Year ------------------
    month = request.query_params.get("month")
    if month:
        try:
            month_int = int(month)
            if 1 <= month_int <= 12:
                queryset = queryset.annotate(month=ExtractMonth('created_at')).filter(month=month_int)
        except ValueError:
            pass

    year = request.query_params.get("year")
    if year:
        try:
            year_int = int(year)
            queryset = queryset.annotate(year=ExtractYear('created_at')).filter(year=year_int)
        except ValueError:
            pass

    # ------------------ Project ------------------
    project_id = request.query_params.get("project_id")
    if project_id:
        try:
            queryset = queryset.filter(project_id=int(project_id))
        except ValueError:
            pass

    # ------------------ Employee / attendance filters ------------------
    # Use assignee FK field for both employee and employee_id params
    employee_id = request.query_params.get("employee") or request.query_params.get("employee_id")
    if employee_id:
        try:
            queryset = queryset.filter(assignee__id=int(employee_id))
        except ValueError:
            pass

    return queryset
