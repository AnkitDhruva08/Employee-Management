from django.contrib import admin

from .models import Component, Issue, IssueActivity, IssueComment, Label, Sprint, Version, WorkflowStatus, WorkLog


@admin.register(Issue)
class IssueAdmin(admin.ModelAdmin):
    list_display = ("key", "summary", "issue_type", "status", "priority", "assignee", "sprint", "updated_at")
    list_filter = ("issue_type", "priority", "status__category", "project")
    search_fields = ("key", "summary")
    raw_id_fields = ("parent", "assignee", "reporter", "sprint")


@admin.register(Sprint)
class SprintAdmin(admin.ModelAdmin):
    list_display = ("name", "project", "state", "start_date", "end_date")
    list_filter = ("state", "project")


admin.site.register([WorkflowStatus, Label, Component, Version, IssueComment, WorkLog, IssueActivity])
