"""Jira-style work management models.

A `core.Project` (with its short `key`, e.g. "EPR") owns workflow statuses,
sprints, labels, components and versions. Issues get human keys like EPR-42.
"""
from django.conf import settings
from django.db import models
from django.utils import timezone


class StatusCategory(models.TextChoices):
    TODO = "todo", "To Do"
    IN_PROGRESS = "in_progress", "In Progress"
    DONE = "done", "Done"


class IssueType(models.TextChoices):
    EPIC = "epic", "Epic"
    STORY = "story", "Story"
    TASK = "task", "Task"
    BUG = "bug", "Bug"
    SUBTASK = "subtask", "Sub-task"


class Priority(models.TextChoices):
    HIGHEST = "highest", "Highest"
    HIGH = "high", "High"
    MEDIUM = "medium", "Medium"
    LOW = "low", "Low"
    LOWEST = "lowest", "Lowest"


class TimeStamped(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class WorkflowStatus(TimeStamped):
    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="workflow_statuses")
    name = models.CharField(max_length=60)
    category = models.CharField(max_length=20, choices=StatusCategory.choices, default=StatusCategory.TODO)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]
        unique_together = [("project", "name")]
        verbose_name_plural = "workflow statuses"

    def __str__(self):
        return f"{self.project_id}:{self.name}"


class Sprint(TimeStamped):
    class State(models.TextChoices):
        FUTURE = "future", "Future"
        ACTIVE = "active", "Active"
        CLOSED = "closed", "Closed"

    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="sprints")
    name = models.CharField(max_length=120)
    goal = models.TextField(blank=True)
    state = models.CharField(max_length=10, choices=State.choices, default=State.FUTURE)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return self.name


class Label(models.Model):
    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="labels")
    name = models.CharField(max_length=50)
    color = models.CharField(max_length=20, default="blue")

    class Meta:
        ordering = ["name"]
        unique_together = [("project", "name")]

    def __str__(self):
        return self.name


class Component(models.Model):
    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="components")
    name = models.CharField(max_length=80)
    description = models.TextField(blank=True)
    lead = models.ForeignKey("core.Employee", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")

    class Meta:
        ordering = ["name"]
        unique_together = [("project", "name")]

    def __str__(self):
        return self.name


class Version(models.Model):
    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="versions")
    name = models.CharField(max_length=60)
    description = models.TextField(blank=True)
    start_date = models.DateField(null=True, blank=True)
    release_date = models.DateField(null=True, blank=True)
    released = models.BooleanField(default=False)

    class Meta:
        ordering = ["release_date", "id"]
        unique_together = [("project", "name")]

    def __str__(self):
        return self.name


class Issue(TimeStamped):
    project = models.ForeignKey("core.Project", on_delete=models.CASCADE, related_name="issues")
    number = models.PositiveIntegerField()
    key = models.CharField(max_length=24, unique=True, db_index=True)
    issue_type = models.CharField(max_length=10, choices=IssueType.choices, default=IssueType.TASK)
    summary = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    status = models.ForeignKey(WorkflowStatus, on_delete=models.PROTECT, related_name="issues")
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)

    assignee = models.ForeignKey("core.Employee", null=True, blank=True, on_delete=models.SET_NULL, related_name="assigned_issues")
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="reported_issues")
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="children",
                               help_text="Epic for stories/tasks/bugs, parent issue for sub-tasks")
    sprint = models.ForeignKey(Sprint, null=True, blank=True, on_delete=models.SET_NULL, related_name="issues")

    story_points = models.DecimalField(max_digits=5, decimal_places=1, null=True, blank=True)
    original_estimate = models.PositiveIntegerField(null=True, blank=True, help_text="minutes")
    time_spent = models.PositiveIntegerField(default=0, help_text="minutes")
    start_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)

    labels = models.ManyToManyField(Label, blank=True, related_name="issues")
    components = models.ManyToManyField(Component, blank=True, related_name="issues")
    fix_versions = models.ManyToManyField(Version, blank=True, related_name="issues")
    watchers = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name="watched_issues")

    rank = models.FloatField(default=0, db_index=True, help_text="ordering within backlog / board column")
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["rank", "id"]
        unique_together = [("project", "number")]
        indexes = [models.Index(fields=["project", "status"]), models.Index(fields=["project", "sprint"])]

    def __str__(self):
        return f"{self.key} {self.summary}"

    @property
    def is_done(self) -> bool:
        return self.status.category == StatusCategory.DONE


class IssueComment(TimeStamped):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    body = models.TextField()

    class Meta:
        ordering = ["created_at"]


class IssueLink(models.Model):
    class LinkType(models.TextChoices):
        BLOCKS = "blocks", "blocks"
        RELATES = "relates", "relates to"
        DUPLICATES = "duplicates", "duplicates"
        CLONES = "clones", "clones"

    source = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="outward_links")
    target = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="inward_links")
    link_type = models.CharField(max_length=12, choices=LinkType.choices, default=LinkType.RELATES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("source", "target", "link_type")]


def attachment_path(instance, filename):
    return f"issue_attachments/{instance.issue.project_id}/{instance.issue_id}/{filename}"


class IssueAttachment(models.Model):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="attachments")
    file = models.FileField(upload_to=attachment_path)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)


class WorkLog(models.Model):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="worklogs")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    minutes = models.PositiveIntegerField()
    comment = models.CharField(max_length=255, blank=True)
    started_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-started_at"]


class IssueActivity(models.Model):
    """Audit trail shown in the issue's History tab."""

    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name="activity")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    field = models.CharField(max_length=40)
    old_value = models.TextField(blank=True)
    new_value = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "issue activity"
