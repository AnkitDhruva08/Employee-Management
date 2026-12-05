"""REST API for Jira-style work management (mounted at /api/work/)."""
from datetime import timedelta

from django.db.models import F, Case, Count, IntegerField, Q, Sum, Value, When
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from core.models import Employee

from .. import services
from ..models import (
    Component,
    Issue,
    IssueAttachment,
    IssueComment,
    IssueLink,
    IssueType,
    Label,
    Priority,
    Sprint,
    StatusCategory,
    Version,
    WorkflowStatus,
    WorkLog,
)
from .serializers import (
    ActivitySerializer,
    AttachmentSerializer,
    CommentSerializer,
    ComponentSerializer,
    IssueBriefSerializer,
    IssueLinkSerializer,
    IssueSerializer,
    LabelSerializer,
    PersonSerializer,
    ProjectSerializer,
    SprintSerializer,
    VersionSerializer,
    WorkflowStatusSerializer,
    WorkLogSerializer,
)

TRACKED_FIELDS = {
    "summary": "Summary", "description": "Description", "issue_type": "Type", "priority": "Priority",
    "status": "Status", "assignee": "Assignee", "sprint": "Sprint", "parent": "Parent",
    "story_points": "Story points", "due_date": "Due date", "start_date": "Start date",
    "original_estimate": "Original estimate",
}


PRIORITY_ORDER = ["lowest", "low", "medium", "high", "highest"]


def priority_weight():
    return Case(*[When(priority=p, then=Value(i)) for i, p in enumerate(PRIORITY_ORDER)], output_field=IntegerField())


def issue_queryset():
    return (
        Issue.objects.select_related("status", "assignee", "parent", "reporter", "sprint")
        .prefetch_related("labels")
        .annotate(
            subtask_count=Count("children", distinct=True),
            subtask_done=Count("children", filter=Q(children__status__category=StatusCategory.DONE), distinct=True),
        )
    )


def apply_issue_filters(qs, params, actor):
    """Shared quick-filters (board, backlog, list): ?q=&assignee=&type=&priority=&status=&label=&epic=&mine=1"""
    if q := params.get("q"):
        qs = qs.filter(Q(summary__icontains=q) | Q(key__iexact=q) | Q(description__icontains=q))
    if assignee := params.get("assignee"):
        ids = assignee.split(",")
        cond = Q(assignee_id__in=[i for i in ids if i.isdigit()])
        if "unassigned" in ids:
            cond |= Q(assignee__isnull=True)
        qs = qs.filter(cond)
    if params.get("mine") in ("1", "true") and actor.employee:
        qs = qs.filter(assignee=actor.employee)
    if t := params.get("type"):
        qs = qs.filter(issue_type__in=t.split(","))
    if p := params.get("priority"):
        qs = qs.filter(priority__in=p.split(","))
    if s := params.get("status"):
        qs = qs.filter(status_id__in=s.split(","))
    if c := params.get("category"):
        qs = qs.filter(status__category__in=c.split(","))
    if label := params.get("label"):
        qs = qs.filter(labels__id__in=label.split(",")).distinct()
    if epic := params.get("epic"):
        qs = qs.filter(parent_id__in=epic.split(","))
    if sprint := params.get("sprint"):
        qs = qs.filter(sprint__isnull=True) if sprint == "backlog" else qs.filter(sprint_id=sprint)
    if params.get("hide_subtasks") in ("1", "true"):
        qs = qs.exclude(issue_type=IssueType.SUBTASK)
    return qs


class WorkBaseViewSet(viewsets.GenericViewSet):
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    @property
    def actor(self):
        if not hasattr(self, "_actor"):
            self._actor = services.get_actor(self.request.user)
            if self._actor.company is None:
                raise PermissionDenied("Your account is not linked to a company.")
        return self._actor

    def allowed_projects(self):
        return services.projects_for(self.actor)

    def get_project(self, pk):
        return get_object_or_404(self.allowed_projects(), pk=pk)


# =========================================================================== projects
class ProjectViewSet(WorkBaseViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                     mixins.CreateModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        return (self.allowed_projects().select_related("lead")
                .prefetch_related("assigned_to", "workflow_statuses").order_by("project_name"))

    def list(self, request, *args, **kwargs):
        for project in self.allowed_projects().filter(Q(key__isnull=True) | Q(key="")):
            services.ensure_project_setup(project)
        return super().list(request, *args, **kwargs)

    def _require_manager(self):
        if not self.actor.is_manager:
            raise PermissionDenied("Only company admins / HR can manage projects.")

    def perform_create(self, serializer):
        self._require_manager()
        data = serializer.validated_data
        key = data.pop("key", "") or services.suggest_key(data["project_name"], self.actor.company)
        if self.actor.company.projects.filter(key=key).exists():
            raise ValidationError({"key": f"Key {key} is already used by another project."})
        today = timezone.localdate()
        project = serializer.save(
            company=self.actor.company, key=key, company_name=self.actor.company.company_name,
            status=data.get("status") or "Active", start_date=data.get("start_date") or today,
            end_date=data.get("end_date") or today + timedelta(days=90),
            created_by=self.request.user, updated_by=self.request.user,
        )
        if self.actor.employee:
            project.assigned_to.add(self.actor.employee)
        services.ensure_project_setup(project)

    def perform_update(self, serializer):
        self._require_manager()
        data = serializer.validated_data
        if "key" in data:
            data.pop("key")  # keys are immutable once issues exist
        serializer.save(updated_by=self.request.user)

    def perform_destroy(self, instance):
        self._require_manager()
        instance.active = False
        instance.save(update_fields=["active"])

    def retrieve(self, request, *args, **kwargs):
        project = self.get_object()
        services.ensure_project_setup(project)
        return Response(self.get_serializer(project).data)

    @action(detail=False, methods=["get"])
    def people(self, request):
        """Active employees of the caller's company (member / lead pickers)."""
        qs = Employee.objects.filter(company=self.actor.company, active=True).order_by("first_name", "last_name")
        return Response(PersonSerializer(qs, many=True).data)

    # ---- board ------------------------------------------------------------
    @action(detail=True, methods=["get"])
    def board(self, request, pk=None):
        """Columns (workflow statuses) with their issues. Scrum boards show the active sprint."""
        project = self.get_project(pk)
        services.ensure_project_setup(project)
        sprint = project.sprints.filter(state=Sprint.State.ACTIVE).first()
        qs = issue_queryset().filter(project=project)
        if project.project_type == "scrum":
            qs = qs.filter(sprint=sprint) if sprint else qs.none()
        qs = apply_issue_filters(qs, request.query_params, self.actor)
        issues = IssueBriefSerializer(qs, many=True).data
        columns = [
            {**WorkflowStatusSerializer(s).data, "issues": [i for i in issues if i["status"]["id"] == s.id]}
            for s in project.workflow_statuses.all()
        ]
        return Response({
            "project": {"id": project.id, "key": project.key, "name": project.project_name,
                        "type": project.project_type},
            "sprint": SprintSerializer(sprint).data if sprint else None,
            "columns": columns,
        })

    # ---- backlog ----------------------------------------------------------
    @action(detail=True, methods=["get"])
    def backlog(self, request, pk=None):
        project = self.get_project(pk)
        services.ensure_project_setup(project)
        qs = apply_issue_filters(
            issue_queryset().filter(project=project).exclude(issue_type__in=[IssueType.EPIC, IssueType.SUBTASK]),
            request.query_params, self.actor,
        )
        issues = IssueBriefSerializer(qs, many=True).data
        sprints = project.sprints.exclude(state=Sprint.State.CLOSED)
        return Response({
            "sprints": [{**SprintSerializer(s).data, "issues": [i for i in issues if i["sprint"] == s.id]}
                        for s in sprints],
            "backlog": [i for i in issues if i["sprint"] is None],
            "epics": IssueBriefSerializer(
                issue_queryset().filter(project=project, issue_type=IssueType.EPIC), many=True).data,
        })

    # ---- summary / reports ------------------------------------------------
    @action(detail=True, methods=["get"])
    def summary(self, request, pk=None):
        project = self.get_project(pk)
        issues = project.issues.all()
        week_ago = timezone.now() - timedelta(days=7)
        by = lambda field: list(issues.values(field).annotate(count=Count("id")).order_by("-count"))
        return Response({
            "totals": issues.aggregate(
                total=Count("id"),
                done=Count("id", filter=Q(status__category=StatusCategory.DONE)),
                in_progress=Count("id", filter=Q(status__category=StatusCategory.IN_PROGRESS)),
                todo=Count("id", filter=Q(status__category=StatusCategory.TODO)),
                overdue=Count("id", filter=Q(due_date__lt=timezone.localdate()) & ~Q(status__category=StatusCategory.DONE)),
            ),
            "recent": {
                "created": issues.filter(created_at__gte=week_ago).count(),
                "updated": issues.filter(updated_at__gte=week_ago).count(),
                "completed": issues.filter(resolved_at__gte=week_ago).count(),
                "due_soon": issues.filter(due_date__range=(timezone.localdate(), timezone.localdate() + timedelta(days=7))).count(),
            },
            "by_status": list(issues.values("status__name", "status__category").annotate(count=Count("id")).order_by("status__position")),
            "by_type": by("issue_type"),
            "by_priority": by("priority"),
            "by_assignee": [
                {"assignee": r["assignee"], "name": f'{r["assignee__first_name"] or "Unassigned"} {r["assignee__last_name"] or ""}'.strip(),
                 "count": r["count"]}
                for r in issues.values("assignee", "assignee__first_name", "assignee__last_name").annotate(count=Count("id")).order_by("-count")
            ],
            "epics": [
                {"id": e.id, "key": e.key, "summary": e.summary,
                 "total": e.children.count(),
                 "done": e.children.filter(status__category=StatusCategory.DONE).count()}
                for e in issues.filter(issue_type=IssueType.EPIC)
            ],
            "activity": ActivitySerializer(
                services.IssueActivity.objects.filter(issue__project=project).select_related("actor", "issue")[:15], many=True).data,
        })

    # ---- configuration lists ---------------------------------------------
    @action(detail=True, methods=["get"])
    def meta(self, request, pk=None):
        """Everything the issue editor needs in one call."""
        project = self.get_project(pk)
        services.ensure_project_setup(project)
        members = project.assigned_to.filter(active=True)
        if not members.exists():
            members = Employee.objects.filter(company=project.company, active=True)
        return Response({
            "statuses": WorkflowStatusSerializer(project.workflow_statuses.all(), many=True).data,
            "sprints": SprintSerializer(project.sprints.exclude(state=Sprint.State.CLOSED), many=True).data,
            "labels": LabelSerializer(project.labels.all(), many=True).data,
            "components": ComponentSerializer(project.components.all(), many=True).data,
            "versions": VersionSerializer(project.versions.all(), many=True).data,
            "epics": IssueBriefSerializer(issue_queryset().filter(project=project, issue_type=IssueType.EPIC), many=True).data,
            "members": PersonSerializer(members, many=True).data,
            "issue_types": [{"value": v, "label": l} for v, l in IssueType.choices],
            "priorities": [{"value": v, "label": l} for v, l in Priority.choices],
        })

    @action(detail=True, methods=["get", "post"])
    def statuses(self, request, pk=None):
        project = self.get_project(pk)
        if request.method == "POST":
            self._require_manager()
            s = WorkflowStatusSerializer(data=request.data)
            s.is_valid(raise_exception=True)
            s.save(project=project, position=project.workflow_statuses.count())
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(WorkflowStatusSerializer(project.workflow_statuses.all(), many=True).data)

    @action(detail=True, methods=["get", "post"])
    def labels(self, request, pk=None):
        return self._simple_collection(request, pk, "labels", LabelSerializer)

    @action(detail=True, methods=["get", "post"])
    def components(self, request, pk=None):
        return self._simple_collection(request, pk, "components", ComponentSerializer)

    @action(detail=True, methods=["get", "post"])
    def versions(self, request, pk=None):
        project = self.get_project(pk)
        if request.method == "POST":
            return self._simple_collection(request, pk, "versions", VersionSerializer)
        qs = project.versions.annotate(
            issue_count=Count("issues"),
            done_count=Count("issues", filter=Q(issues__status__category=StatusCategory.DONE)),
        )
        return Response(VersionSerializer(qs, many=True).data)

    def _simple_collection(self, request, pk, related, serializer_cls):
        project = self.get_project(pk)
        if request.method == "POST":
            s = serializer_cls(data=request.data)
            s.is_valid(raise_exception=True)
            s.save(project=project)
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(serializer_cls(getattr(project, related).all(), many=True).data)


class WorkflowStatusViewSet(WorkBaseViewSet, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = WorkflowStatusSerializer

    def get_queryset(self):
        return WorkflowStatus.objects.filter(project__in=self.allowed_projects())

    def perform_destroy(self, instance):
        if instance.issues.exists():
            raise ValidationError("Move the issues out of this status before deleting it.")
        instance.delete()

    @action(detail=False, methods=["post"])
    def reorder(self, request):
        """Body: {"ids": [3, 1, 2]} - new column order."""
        for pos, sid in enumerate(request.data.get("ids", [])):
            self.get_queryset().filter(pk=sid).update(position=pos)
        return Response({"ok": True})


class LabelViewSet(WorkBaseViewSet, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = LabelSerializer

    def get_queryset(self):
        return Label.objects.filter(project__in=self.allowed_projects())


class ComponentViewSet(WorkBaseViewSet, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = ComponentSerializer

    def get_queryset(self):
        return Component.objects.filter(project__in=self.allowed_projects())


class VersionViewSet(WorkBaseViewSet, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = VersionSerializer

    def get_queryset(self):
        return Version.objects.filter(project__in=self.allowed_projects())


# =========================================================================== sprints
class SprintViewSet(WorkBaseViewSet, mixins.CreateModelMixin, mixins.RetrieveModelMixin,
                    mixins.UpdateModelMixin, mixins.DestroyModelMixin, mixins.ListModelMixin):
    serializer_class = SprintSerializer

    def get_queryset(self):
        qs = Sprint.objects.filter(project__in=self.allowed_projects())
        if project := self.request.query_params.get("project"):
            qs = qs.filter(project_id=project)
        return qs

    def perform_create(self, serializer):
        project = self.get_project(self.request.data.get("project"))
        n = project.sprints.count() + 1
        serializer.save(project=project, name=serializer.validated_data.get("name") or f"{project.key} Sprint {n}",
                        position=n)

    def perform_destroy(self, instance):
        instance.issues.update(sprint=None)
        instance.delete()

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        sprint = self.get_object()
        try:
            services.start_sprint(sprint, request.data.get("start_date"), request.data.get("end_date"))
        except ValueError as exc:
            raise ValidationError(str(exc))
        if goal := request.data.get("goal"):
            sprint.goal = goal
            sprint.save(update_fields=["goal"])
        return Response(SprintSerializer(sprint).data)

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        sprint = self.get_object()
        move_to = None
        if target := request.data.get("move_to"):
            move_to = get_object_or_404(self.get_queryset(), pk=target, state=Sprint.State.FUTURE)
        result = services.complete_sprint(sprint, move_to)
        return Response({**result, "sprint": SprintSerializer(sprint).data})


# =========================================================================== issues
class IssueViewSet(WorkBaseViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                   mixins.CreateModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin):
    serializer_class = IssueSerializer
    lookup_value_regex = r"[A-Za-z0-9-]+"
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        qs = issue_queryset().filter(project__in=self.allowed_projects())
        if self.action == "list":
            if project := self.request.query_params.get("project"):
                qs = qs.filter(project_id=project)
            qs = apply_issue_filters(qs, self.request.query_params, self.actor)
            ordering = self.request.query_params.get("ordering", "-updated_at")
            allowed = {"key", "-key", "updated_at", "-updated_at", "created_at", "-created_at", "priority",
                       "-priority", "due_date", "-due_date", "rank", "summary", "-summary", "status__position",
                       "-status__position"}
            ordering = ordering if ordering in allowed else "-updated_at"
            desc = ordering.startswith("-")
            field = ordering.lstrip("-")
            if field == "key":  # EPR-2 before EPR-10
                qs = qs.order_by(f"{'-' if desc else ''}number")
            elif field == "priority":  # semantic order, not alphabetical
                qs = qs.annotate(priority_weight=priority_weight()).order_by(f"{'-' if desc else ''}priority_weight", "-updated_at")
            else:
                qs = qs.order_by(ordering)
        return qs

    def get_serializer_class(self):
        return IssueBriefSerializer if self.action == "list" else IssueSerializer

    def get_object(self):
        """Accept either numeric id or issue key (EPR-12)."""
        lookup = self.kwargs[self.lookup_field]
        qs = self.get_queryset()
        issue = get_object_or_404(qs, pk=lookup) if str(lookup).isdigit() else get_object_or_404(qs, key__iexact=lookup)
        return issue

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        limit = min(int(request.query_params.get("limit", 200)), 500)
        return Response({"count": qs.count(), "results": IssueBriefSerializer(qs[:limit], many=True).data})

    def _validate_relations(self, project, data):
        for field in ("status", "sprint", "parent"):
            obj = data.get(field)
            if obj is not None and obj.project_id != project.id:
                raise ValidationError({f"{field}_id": "Must belong to the same project."})
        if (a := data.get("assignee")) and a.company_id != project.company_id:
            raise ValidationError({"assignee_id": "Assignee must belong to your company."})

    def perform_create(self, serializer):
        project = self.get_project(self.request.data.get("project"))
        services.ensure_project_setup(project)
        data = serializer.validated_data
        self._validate_relations(project, data)
        number = services.next_issue_number(project)
        issue = serializer.save(
            project=project, number=number, key=f"{project.key}-{number}",
            status=data.get("status") or project.workflow_statuses.first(),
            reporter=self.request.user, rank=services.next_rank(project),
        )
        services.sync_resolution(issue)
        issue.save(update_fields=["resolved_at"])
        issue.watchers.add(self.request.user)
        services.record_activity(issue, self.request.user, "Created", "", issue.key)
        if issue.assignee and issue.assignee != self.actor.employee:
            services.notify(issue.assignee, f"{issue.key} was assigned to you: {issue.summary}", issue)

    def perform_update(self, serializer):
        issue = serializer.instance
        before = {f: getattr(issue, f) for f in TRACKED_FIELDS}
        self._validate_relations(issue.project, serializer.validated_data)
        issue = serializer.save()
        services.sync_resolution(issue)
        issue.save(update_fields=["resolved_at"])
        for field, label in TRACKED_FIELDS.items():
            services.record_activity(issue, self.request.user, label, before[field], getattr(issue, field))
        if issue.assignee and issue.assignee != before["assignee"] and issue.assignee != self.actor.employee:
            services.notify(issue.assignee, f"{issue.key} was assigned to you: {issue.summary}", issue)
        elif before["status"] != issue.status and issue.reporter_id and issue.reporter_id != self.request.user.id:
            reporter_emp = Employee.objects.filter(user_id=issue.reporter_id).first()
            services.notify(reporter_emp, f"{issue.key} moved to {issue.status.name}", issue)

    def retrieve(self, request, *args, **kwargs):
        issue = self.get_object()
        return Response(IssueSerializer(issue, context={"request": request}).data)

    # ---- drag & drop ----------------------------------------------------
    @action(detail=True, methods=["post"])
    def move(self, request, pk=None):
        """Drag & drop: {status_id?, sprint_id? ('backlog' or id), before_id?, after_id?}"""
        issue = self.get_object()
        old_status, old_sprint = issue.status, issue.sprint
        if (sid := request.data.get("status_id")) is not None:
            issue.status = get_object_or_404(WorkflowStatus, pk=sid, project=issue.project)
        if "sprint_id" in request.data:
            sp = request.data.get("sprint_id")
            issue.sprint = None if sp in (None, "", "backlog") else get_object_or_404(Sprint, pk=sp, project=issue.project)
        before = Issue.objects.filter(pk=request.data.get("before_id")).values_list("rank", flat=True).first()
        after = Issue.objects.filter(pk=request.data.get("after_id")).values_list("rank", flat=True).first()
        if before is not None and after is not None:
            issue.rank = (before + after) / 2
        elif after is not None:      # dropped at the top -> above `after`
            issue.rank = after - 1000
        elif before is not None:     # dropped at the bottom -> below `before`
            issue.rank = before + 1000
        services.sync_resolution(issue)
        issue.save()
        services.record_activity(issue, request.user, "Status", old_status, issue.status)
        services.record_activity(issue, request.user, "Sprint", old_sprint, issue.sprint)
        return Response(IssueBriefSerializer(issue_queryset().get(pk=issue.pk)).data)

    # ---- collaboration --------------------------------------------------
    @action(detail=True, methods=["get", "post"])
    def comments(self, request, pk=None):
        issue = self.get_object()
        if request.method == "POST":
            s = CommentSerializer(data=request.data)
            s.is_valid(raise_exception=True)
            s.save(issue=issue, author=request.user)
            issue.watchers.add(request.user)
            for watcher in issue.watchers.exclude(pk=request.user.pk):
                emp = Employee.objects.filter(user=watcher).first()
                services.notify(emp, f"New comment on {issue.key}: {issue.summary}", issue)
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(CommentSerializer(issue.comments.select_related("author"), many=True).data)

    @action(detail=True, methods=["patch", "delete"], url_path=r"comments/(?P<comment_id>\d+)")
    def comment_detail(self, request, pk=None, comment_id=None):
        comment = get_object_or_404(IssueComment, pk=comment_id, issue=self.get_object())
        if comment.author_id != request.user.id:
            raise PermissionDenied("You can only edit your own comments.")
        if request.method == "DELETE":
            comment.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        s = CommentSerializer(comment, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)

    @action(detail=True, methods=["get"])
    def activity(self, request, pk=None):
        return Response(ActivitySerializer(self.get_object().activity.select_related("actor"), many=True).data)

    @action(detail=True, methods=["get", "post"])
    def worklogs(self, request, pk=None):
        issue = self.get_object()
        if request.method == "POST":
            s = WorkLogSerializer(data=request.data)
            s.is_valid(raise_exception=True)
            log = s.save(issue=issue, author=request.user)
            Issue.objects.filter(pk=issue.pk).update(time_spent=issue.time_spent + log.minutes)
            services.record_activity(issue, request.user, "Time logged", "", f"{log.minutes}m")
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(WorkLogSerializer(issue.worklogs.select_related("author"), many=True).data)

    @action(detail=True, methods=["post", "delete"])
    def watch(self, request, pk=None):
        issue = self.get_object()
        (issue.watchers.add if request.method == "POST" else issue.watchers.remove)(request.user)
        return Response({"watching": request.method == "POST", "watcher_count": issue.watchers.count()})

    @action(detail=True, methods=["post"])
    def links(self, request, pk=None):
        issue = self.get_object()
        target = get_object_or_404(self.get_queryset(), key__iexact=request.data.get("target_key", ""))
        if target.pk == issue.pk:
            raise ValidationError("An issue cannot link to itself.")
        link, _ = IssueLink.objects.get_or_create(source=issue, target=target,
                                                  link_type=request.data.get("link_type", "relates"))
        services.record_activity(issue, request.user, "Link", "", f"{link.get_link_type_display()} {target.key}")
        return Response(IssueLinkSerializer(link).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["delete"], url_path=r"links/(?P<link_id>\d+)")
    def unlink(self, request, pk=None, link_id=None):
        issue = self.get_object()
        IssueLink.objects.filter(Q(source=issue) | Q(target=issue), pk=link_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get", "post"])
    def attachments(self, request, pk=None):
        issue = self.get_object()
        if request.method == "POST":
            upload = request.FILES.get("file")
            if not upload:
                raise ValidationError({"file": "No file uploaded."})
            att = IssueAttachment.objects.create(issue=issue, file=upload, uploaded_by=request.user)
            services.record_activity(issue, request.user, "Attachment", "", att.file.name.rsplit("/", 1)[-1])
            return Response(AttachmentSerializer(att, context={"request": request}).data, status=status.HTTP_201_CREATED)
        return Response(AttachmentSerializer(issue.attachments.all(), many=True, context={"request": request}).data)


# =========================================================================== my work
class MyWorkViewSet(WorkBaseViewSet):
    def list(self, request):
        """'Your work' page: assigned to me, recently updated, watched."""
        projects = self.allowed_projects()
        qs = issue_queryset().filter(project__in=projects)
        emp = self.actor.employee
        assigned = (qs.filter(assignee=emp).exclude(status__category=StatusCategory.DONE)
                    .annotate(priority_weight=priority_weight())
                    .order_by(F("due_date").asc(nulls_last=True), "-priority_weight") if emp else qs.none())
        return Response({
            "assigned": IssueBriefSerializer(assigned[:50], many=True).data,
            "recent": IssueBriefSerializer(qs.order_by("-updated_at")[:20], many=True).data,
            "watching": IssueBriefSerializer(qs.filter(watchers=request.user).order_by("-updated_at")[:20], many=True).data,
            "stats": {
                "assigned_open": assigned.count(),
                "due_this_week": assigned.filter(due_date__lte=timezone.localdate() + timedelta(days=7)).count(),
                "done_this_week": qs.filter(assignee=emp, resolved_at__gte=timezone.now() - timedelta(days=7)).count() if emp else 0,
                "story_points_open": float(assigned.aggregate(s=Sum("story_points"))["s"] or 0),
            },
            "projects": ProjectSerializer(projects.prefetch_related("assigned_to", "workflow_statuses"), many=True).data,
        })
