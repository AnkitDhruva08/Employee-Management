"""Model signals that create in-app notifications for project / task assignments."""
import logging

from django.contrib.auth import get_user_model
from django.db.models.signals import m2m_changed, post_save
from django.dispatch import receiver

from core.models import Employee, KanbanTask, Notification, Project

logger = logging.getLogger(__name__)
User = get_user_model()


def notify_users(employees, message, notif_type, url):
    """Create a Notification for the User account behind each Employee."""
    for employee in employees:
        if not employee:
            continue
        email = getattr(employee, "company_email", None)
        user = User.objects.filter(email=email).first() if email else None
        if user is None:
            logger.warning("No user account for employee e-mail %s; notification skipped", email)
            continue
        Notification.objects.create(user=user, message=message, notification_type=notif_type, url=url)
        logger.debug("Notification sent to %s: %s", email, message)


@receiver(m2m_changed, sender=Project.assigned_to.through)
def notify_on_project_assigned_to_changed(sender, instance, action, pk_set, **kwargs):
    if action != "post_add":
        return
    employees = set(instance.assigned_to.all())
    for task in instance.tasks.all():
        employees.update(task.members.all())
    notify_users(
        employees,
        f"You have been assigned to the project '{instance.project_name}'.",
        "project",
        f"/projects/{instance.id}/",
    )


@receiver(post_save, sender=KanbanTask)
def notify_on_task_create(sender, instance, created, **kwargs):
    if not created or not instance.project_id:
        return
    assignees = instance.assignee.all()
    if assignees:
        notify_users(
            assignees,
            f"You have been assigned to task: '{instance.title}' by {instance.company.company_name}.",
            "task",
            f"/kanban-board/{instance.project_id}/",
        )


@receiver(m2m_changed, sender=KanbanTask.assignee.through)
def notify_on_task_assignee_changed(sender, instance, action, pk_set, **kwargs):
    if action not in ("post_add", "post_remove") or not instance.project_id or not pk_set:
        return
    employees = Employee.objects.filter(pk__in=pk_set)
    if action == "post_add":
        message = f"You have been assigned to task: '{instance.title}' by {instance.company.company_name}."
    else:
        message = f"You have been unassigned from task: '{instance.title}'."
    notify_users(employees, message, "task", f"/kanban-board/{instance.project_id}/")
