from django.apps import AppConfig


class WorkConfig(AppConfig):
    """Jira-style work management: issues, sprints, boards, backlog."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "work"
    verbose_name = "Work management"
