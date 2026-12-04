"""Demo Jira data for the seeded "Acme Technologies" company (used by `seed_data`)."""
from datetime import timedelta

from django.utils import timezone

from core.models import Employee, Project

from . import services
from .models import Component, Issue, IssueComment, IssueType, Label, Sprint, Version


def seed_work_demo(company, owner) -> bool:
    project = Project.objects.filter(company=company, project_name="Employee Portal Revamp").first()
    if project is None or project.issues.exists():
        return False

    today = timezone.localdate()
    emps = {e.first_name: e for e in Employee.objects.filter(company=company)}
    project.key = "EPR"
    project.project_type = "scrum"
    project.lead = emps.get("Priya")
    project.save()
    services.ensure_project_setup(project)
    statuses = {s.name: s for s in project.workflow_statuses.all()}

    labels = {n: Label.objects.create(project=project, name=n, color=c) for n, c in
              [("frontend", "blue"), ("backend", "green"), ("ux", "purple"), ("security", "red"), ("tech-debt", "amber")]}
    comps = {n: Component.objects.create(project=project, name=n) for n in ["Web App", "API", "Notifications"]}
    v1 = Version.objects.create(project=project, name="v1.0", release_date=today + timedelta(days=14))
    Version.objects.create(project=project, name="v1.1", release_date=today + timedelta(days=45))

    s1 = Sprint.objects.create(project=project, name="EPR Sprint 1", state=Sprint.State.CLOSED, position=1,
                               start_date=today - timedelta(days=24), end_date=today - timedelta(days=10),
                               completed_at=timezone.now() - timedelta(days=10), goal="Foundation & auth")
    s2 = Sprint.objects.create(project=project, name="EPR Sprint 2", state=Sprint.State.ACTIVE, position=2,
                               start_date=today - timedelta(days=9), end_date=today + timedelta(days=5),
                               goal="Leave workflow and Kanban notifications")
    s3 = Sprint.objects.create(project=project, name="EPR Sprint 3", state=Sprint.State.FUTURE, position=3,
                               goal="Reporting & polish")

    def make(summary, itype="task", status="To Do", sprint=None, assignee=None, parent=None, points=None,
             priority="medium", lbls=(), comp=None, due=None, desc=""):
        n = services.next_issue_number(project)
        issue = Issue.objects.create(
            project=project, number=n, key=f"EPR-{n}", issue_type=itype, summary=summary,
            description=desc or f"<p>{summary}.</p>", status=statuses[status], priority=priority,
            assignee=emps.get(assignee), reporter=owner, parent=parent, sprint=sprint,
            story_points=points, rank=n * 1000, due_date=due,
        )
        services.sync_resolution(issue)
        issue.save(update_fields=["resolved_at"])
        issue.labels.set([labels[l] for l in lbls])
        if comp:
            issue.components.add(comps[comp])
        issue.fix_versions.add(v1)
        issue.watchers.add(owner)
        return issue

    e_auth = make("Authentication & onboarding", "epic", "Done", assignee="Priya")
    e_leave = make("Leave management workflow", "epic", "In Progress", assignee="Rahul")
    e_notif = make("Real-time notifications", "epic", "In Progress", assignee="Ankit")
    e_reports = make("Reports & analytics", "epic", "To Do", assignee="Priya")

    make("Login page redesign", "story", "Done", s1, "Sneha", e_auth, 3, "high", ["frontend", "ux"], "Web App")
    make("JWT refresh token rotation", "task", "Done", s1, "Arjun", e_auth, 5, "high", ["backend", "security"], "API")
    make("Password reset e-mail template", "task", "Done", s1, "Arjun", e_auth, 2, lbls=["backend"])

    story = make("Employee can apply for half-day leave", "story", "In Progress", s2, "Sneha", e_leave, 5, "high",
                 ["frontend"], "Web App", today + timedelta(days=3),
                 "<p><strong>As an</strong> employee <strong>I want</strong> to apply for half-day leave "
                 "<strong>so that</strong> I don't lose a full day for short appointments.</p>"
                 "<ul><li>Choose first or second half</li><li>Balance deducts 0.5 day</li></ul>")
    make("Half-day option in leave form", "subtask", "Done", s2, "Sneha", story, None, lbls=["frontend"])
    make("Deduct 0.5 day from leave balance", "subtask", "In Progress", s2, "Arjun", story, None, lbls=["backend"])
    make("HR → Admin two-step approval", "story", "In Review", s2, "Arjun", e_leave, 8, "highest", ["backend"], "API",
         today + timedelta(days=2))
    bug = make("Leave balance shows negative value after cancellation", "bug", "To Do", s2, "Arjun", e_leave, 3,
               "highest", ["backend"], "API", today + timedelta(days=1))
    make("Publish task events to Kafka", "task", "In Progress", s2, "Ankit", e_notif, 5, "high", ["backend"], "Notifications")
    make("Notification bell dropdown", "story", "To Do", s2, "Sneha", e_notif, 3, lbls=["frontend"], comp="Web App")
    make("E2E tests for leave approval", "task", "To Do", s2, "Kavya", e_leave, 3, "medium", comp="Web App")

    make("Attendance export to Excel", "story", "To Do", s3, "Ankit", e_reports, 5, lbls=["backend"])
    make("Headcount dashboard widgets", "story", "To Do", s3, "Sneha", e_reports, 5, lbls=["frontend", "ux"])
    make("Upgrade Django to latest LTS", "task", "To Do", None, None, None, 3, "low", ["tech-debt"])
    make("Profile image not updating in header", "bug", "To Do", None, "Sneha", None, 2, "medium", ["frontend"])
    make("Rate-limit login endpoint", "task", "To Do", None, None, e_auth, 2, "high", ["security", "backend"])

    IssueComment.objects.create(issue=bug, author=owner, body="Repro: apply 1 day, cancel, re-apply 2 days → balance -1.")
    IssueComment.objects.create(issue=bug, author=emps["Arjun"].user, body="Looking into it - cancellation doesn't restore used_days.")
    return True
