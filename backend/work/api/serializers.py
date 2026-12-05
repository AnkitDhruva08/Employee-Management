from django.db.models import Count, Q, Sum
from rest_framework import serializers

from core.models import Employee, Project

from ..models import (
    Component,
    Issue,
    IssueActivity,
    IssueAttachment,
    IssueComment,
    IssueLink,
    IssueType,
    Label,
    Sprint,
    StatusCategory,
    Version,
    WorkflowStatus,
    WorkLog,
)


# --------------------------------------------------------------------------- people
class PersonSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = ["id", "name", "designation", "company_email", "avatar"]

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()

    def get_avatar(self, obj):
        return obj.profile_image.url if obj.profile_image else None


def user_display(user):
    if user is None:
        return None
    emp = getattr(user, "employee_profile", None)
    name = f"{emp.first_name} {emp.last_name}".strip() if emp else (user.get_full_name() or user.username)
    return {"id": user.id, "name": name, "email": user.email}


# --------------------------------------------------------------------------- project config
class WorkflowStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkflowStatus
        fields = ["id", "name", "category", "position"]


class LabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Label
        fields = ["id", "name", "color"]


class ComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Component
        fields = ["id", "name", "description", "lead"]


class VersionSerializer(serializers.ModelSerializer):
    issue_count = serializers.IntegerField(read_only=True, default=0)
    done_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Version
        fields = ["id", "name", "description", "start_date", "release_date", "released", "issue_count", "done_count"]


class SprintSerializer(serializers.ModelSerializer):
    issue_count = serializers.SerializerMethodField()
    points = serializers.SerializerMethodField()

    class Meta:
        model = Sprint
        fields = ["id", "project", "name", "goal", "state", "start_date", "end_date", "completed_at",
                  "position", "issue_count", "points"]
        read_only_fields = ["state", "completed_at", "project"]
        extra_kwargs = {"name": {"required": False, "allow_blank": True}}

    def get_issue_count(self, obj):
        return obj.issues.count()

    def get_points(self, obj):
        agg = obj.issues.aggregate(
            total=Sum("story_points"),
            done=Sum("story_points", filter=Q(status__category=StatusCategory.DONE)),
        )
        return {"total": float(agg["total"] or 0), "done": float(agg["done"] or 0)}


class ProjectSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="project_name")
    lead = PersonSerializer(read_only=True)
    lead_id = serializers.PrimaryKeyRelatedField(
        source="lead", queryset=Employee.objects.all(), write_only=True, required=False, allow_null=True
    )
    member_ids = serializers.PrimaryKeyRelatedField(
        source="assigned_to", queryset=Employee.objects.all(), many=True, write_only=True, required=False
    )
    members = PersonSerializer(source="assigned_to", many=True, read_only=True)
    statuses = WorkflowStatusSerializer(source="workflow_statuses", many=True, read_only=True)
    issue_stats = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "key", "name", "description", "project_type", "status", "start_date", "end_date",
                  "client_name", "lead", "lead_id", "members", "member_ids", "statuses", "issue_stats",
                  "created_at", "updated_at"]
        read_only_fields = ["created_at", "updated_at"]
        extra_kwargs = {
            "key": {"required": False},
            "status": {"required": False},
            "start_date": {"required": False},
            "end_date": {"required": False},
        }

    def get_issue_stats(self, obj):
        agg = obj.issues.aggregate(
            total=Count("id"),
            done=Count("id", filter=Q(status__category=StatusCategory.DONE)),
            in_progress=Count("id", filter=Q(status__category=StatusCategory.IN_PROGRESS)),
        )
        return agg

    def validate_key(self, value):
        value = (value or "").upper().strip()
        if value and not value.isalnum():
            raise serializers.ValidationError("Key may only contain letters and numbers.")
        if value and not 2 <= len(value) <= 10:
            raise serializers.ValidationError("Key must be 2-10 characters.")
        return value


# --------------------------------------------------------------------------- issues
class IssueBriefSerializer(serializers.ModelSerializer):
    """Compact representation used on boards, backlogs and lists."""

    status = WorkflowStatusSerializer(read_only=True)
    assignee = PersonSerializer(read_only=True)
    labels = LabelSerializer(many=True, read_only=True)
    parent = serializers.SerializerMethodField()
    subtask_count = serializers.IntegerField(read_only=True, default=0)
    subtask_done = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Issue
        fields = ["id", "key", "project", "issue_type", "summary", "status", "priority", "assignee",
                  "story_points", "sprint", "parent", "labels", "due_date", "rank",
                  "subtask_count", "subtask_done", "created_at", "updated_at", "resolved_at"]

    def get_parent(self, obj):
        p = obj.parent
        return {"id": p.id, "key": p.key, "summary": p.summary, "issue_type": p.issue_type} if p else None


class IssueSerializer(IssueBriefSerializer):
    """Full issue detail + write fields."""

    reporter = serializers.SerializerMethodField()
    components = ComponentSerializer(many=True, read_only=True)
    fix_versions = VersionSerializer(many=True, read_only=True)
    children = IssueBriefSerializer(many=True, read_only=True)
    links = serializers.SerializerMethodField()
    watcher_count = serializers.SerializerMethodField()
    is_watching = serializers.SerializerMethodField()

    # write-only relations
    status_id = serializers.PrimaryKeyRelatedField(source="status", queryset=WorkflowStatus.objects.all(),
                                                   write_only=True, required=False)
    assignee_id = serializers.PrimaryKeyRelatedField(source="assignee", queryset=Employee.objects.all(),
                                                     write_only=True, required=False, allow_null=True)
    parent_id = serializers.PrimaryKeyRelatedField(source="parent", queryset=Issue.objects.all(),
                                                   write_only=True, required=False, allow_null=True)
    sprint_id = serializers.PrimaryKeyRelatedField(source="sprint", queryset=Sprint.objects.all(),
                                                   write_only=True, required=False, allow_null=True)
    label_ids = serializers.PrimaryKeyRelatedField(source="labels", queryset=Label.objects.all(), many=True,
                                                   write_only=True, required=False)
    component_ids = serializers.PrimaryKeyRelatedField(source="components", queryset=Component.objects.all(),
                                                       many=True, write_only=True, required=False)
    fix_version_ids = serializers.PrimaryKeyRelatedField(source="fix_versions", queryset=Version.objects.all(),
                                                         many=True, write_only=True, required=False)

    class Meta(IssueBriefSerializer.Meta):
        fields = IssueBriefSerializer.Meta.fields + [
            "description", "reporter", "components", "fix_versions", "children", "links",
            "original_estimate", "time_spent", "start_date", "watcher_count", "is_watching",
            "status_id", "assignee_id", "parent_id", "sprint_id", "label_ids", "component_ids", "fix_version_ids",
        ]
        read_only_fields = ["key", "project", "rank", "time_spent", "resolved_at"]

    def get_reporter(self, obj):
        return user_display(obj.reporter)

    def get_links(self, obj):
        out = [{"id": l.id, "type": l.link_type, "direction": "outward",
                "issue": {"id": l.target.id, "key": l.target.key, "summary": l.target.summary,
                          "status": l.target.status.name, "category": l.target.status.category}}
               for l in obj.outward_links.select_related("target__status")]
        inn = [{"id": l.id, "type": l.link_type, "direction": "inward",
                "issue": {"id": l.source.id, "key": l.source.key, "summary": l.source.summary,
                          "status": l.source.status.name, "category": l.source.status.category}}
               for l in obj.inward_links.select_related("source__status")]
        return out + inn

    def get_watcher_count(self, obj):
        return obj.watchers.count()

    def get_is_watching(self, obj):
        request = self.context.get("request")
        return bool(request and obj.watchers.filter(pk=request.user.pk).exists())

    def validate(self, attrs):
        issue_type = attrs.get("issue_type", getattr(self.instance, "issue_type", IssueType.TASK))
        parent = attrs.get("parent", getattr(self.instance, "parent", None))
        if parent is not None:
            if issue_type == IssueType.EPIC:
                raise serializers.ValidationError({"parent_id": "Epics cannot have a parent."})
            if issue_type == IssueType.SUBTASK and parent.issue_type in (IssueType.EPIC, IssueType.SUBTASK):
                raise serializers.ValidationError({"parent_id": "A sub-task's parent must be a story, task or bug."})
            if issue_type != IssueType.SUBTASK and parent.issue_type != IssueType.EPIC:
                raise serializers.ValidationError({"parent_id": "Only epics can be parents of this issue type."})
            if self.instance and parent.pk == self.instance.pk:
                raise serializers.ValidationError({"parent_id": "An issue cannot be its own parent."})
        elif issue_type == IssueType.SUBTASK:
            raise serializers.ValidationError({"parent_id": "Sub-tasks need a parent issue."})
        return attrs


class CommentSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()

    class Meta:
        model = IssueComment
        fields = ["id", "body", "author", "created_at", "updated_at"]

    def get_author(self, obj):
        return user_display(obj.author)


class ActivitySerializer(serializers.ModelSerializer):
    actor = serializers.SerializerMethodField()
    issue_key = serializers.CharField(source="issue.key", read_only=True)

    class Meta:
        model = IssueActivity
        fields = ["id", "field", "old_value", "new_value", "actor", "issue_key", "created_at"]

    def get_actor(self, obj):
        return user_display(obj.actor)


class WorkLogSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()

    class Meta:
        model = WorkLog
        fields = ["id", "minutes", "comment", "started_at", "author", "created_at"]

    def get_author(self, obj):
        return user_display(obj.author)


class AttachmentSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = IssueAttachment
        fields = ["id", "file", "name", "created_at"]

    def get_name(self, obj):
        return obj.file.name.rsplit("/", 1)[-1]


class IssueLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = IssueLink
        fields = ["id", "source", "target", "link_type"]
