"""Business logic for the work-management module (kept out of views)."""
import logging
import re
from dataclasses import dataclass
from typing import Optional

from django.db import transaction
from django.db.models import F, Max
from django.utils import timezone

from core.models import Company, Employee, Project
from core.services.kafka import send_to_kafka

from .models import Issue, IssueActivity, Sprint, StatusCategory, WorkflowStatus

logger = logging.getLogger(__name__)

DEFAULT_WORKFLOW = [
    ("To Do", StatusCategory.TODO),
    ("In Progress", StatusCategory.IN_PROGRESS),
    ("In Review", StatusCategory.IN_PROGRESS),
    ("Done", StatusCategory.DONE),
]


# --------------------------------------------------------------------------- scope
@dataclass
class Actor:
    """Who is making the request and which company they belong to."""

    user: object
    company: Optional[Company]
    employee: Optional[Employee]

    @property
    def is_manager(self) -> bool:
        """Company owners, Admins (role 1) and HR (role 2) can manage projects."""
        if self.user.is_company:
            return True
        return bool(self.employee and self.employee.role_id in (1, 2))


def get_actor(user) -> Actor:
    employee = None
    company = None
    if getattr(user, "is_company", False):
        company = Company.objects.filter(user=user).first()
    else:
        employee = Employee.objects.select_related("company").filter(company_email=user.email).first()
        company = employee.company if employee else None
    return Actor(user=user, company=company, employee=employee)


def projects_for(actor: Actor):
    qs = Project.objects.filter(company=actor.company, active=True) if actor.company else Project.objects.none()
    if actor.is_manager:
        return qs
    return qs.filter(assigned_to=actor.employee).distinct()


# --------------------------------------------------------------------------- projects
def suggest_key(name: str, company: Company) -> str:
    """Build a unique 2-6 letter project key from the project name."""
    words = re.findall(r"[A-Za-z0-9]+", name.upper())
    base = "".join(w[0] for w in words)[:4] if len(words) > 1 else (words[0][:4] if words else "PRJ")
    base = base if len(base) >= 2 else (base + "PRJ")[:3]
    key, n = base, 1
    while Project.objects.filter(company=company, key=key).exists():
        n += 1
        key = f"{base}{n}"
    return key


def ensure_project_setup(project: Project) -> None:
    """Give a project a key and the default workflow if it has none yet."""
    if not project.key:
        project.key = suggest_key(project.project_name, project.company)
        project.save(update_fields=["key"])
    if not project.workflow_statuses.exists():
        WorkflowStatus.objects.bulk_create(
            WorkflowStatus(project=project, name=name, category=cat, position=i)
            for i, (name, cat) in enumerate(DEFAULT_WORKFLOW)
        )


# --------------------------------------------------------------------------- issues
@transaction.atomic
def next_issue_number(project: Project) -> int:
    Project.objects.filter(pk=project.pk).update(issue_counter=F("issue_counter") + 1)
    project.refresh_from_db(fields=["issue_counter"])
    return project.issue_counter


def next_rank(project: Project) -> float:
    top = Issue.objects.filter(project=project).aggregate(m=Max("rank"))["m"]
    return (top or 0) + 1000


def record_activity(issue: Issue, actor_user, field: str, old, new) -> None:
    if str(old or "") == str(new or ""):
        return
    IssueActivity.objects.create(
        issue=issue, actor=actor_user, field=field,
        old_value="" if old is None else str(old), new_value="" if new is None else str(new),
    )


def notify(employee: Optional[Employee], message: str, issue: Issue) -> None:
    """Push an in-app notification through Kafka (stored by the notification consumer)."""
    if not employee or not employee.user_id:
        return
    send_to_kafka("notifications", {
        "user_id": employee.user_id,
        "message": message,
        "type": "task",
        "url": f"/work/projects/{issue.project_id}/issues/{issue.key}",
    })


def sync_resolution(issue: Issue) -> None:
    """Keep resolved_at in sync with the status category."""
    done = issue.status.category == StatusCategory.DONE
    if done and not issue.resolved_at:
        issue.resolved_at = timezone.now()
    elif not done and issue.resolved_at:
        issue.resolved_at = None


# --------------------------------------------------------------------------- sprints
@transaction.atomic
def start_sprint(sprint: Sprint, start_date=None, end_date=None) -> Sprint:
    if Sprint.objects.filter(project=sprint.project, state=Sprint.State.ACTIVE).exclude(pk=sprint.pk).exists():
        raise ValueError("Another sprint is already active in this project. Complete it first.")
    sprint.state = Sprint.State.ACTIVE
    sprint.start_date = start_date or sprint.start_date or timezone.localdate()
    sprint.end_date = end_date or sprint.end_date or (sprint.start_date + timezone.timedelta(days=14))
    sprint.save()
    return sprint


@transaction.atomic
def complete_sprint(sprint: Sprint, move_to: Optional[Sprint] = None) -> dict:
    """Close the sprint; unfinished issues go to `move_to` sprint or the backlog."""
    open_issues = sprint.issues.exclude(status__category=StatusCategory.DONE)
    moved = open_issues.count()
    open_issues.update(sprint=move_to)
    sprint.state = Sprint.State.CLOSED
    sprint.completed_at = timezone.now()
    sprint.save(update_fields=["state", "completed_at", "updated_at"])
    return {"completed": sprint.issues.count(), "moved": moved}
