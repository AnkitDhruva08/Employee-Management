"""Sends lifecycle e-mails for events published on the `employee-events` topic."""
import logging

from django.conf import settings
from django.core.mail import send_mail

from .base import BaseKafkaConsumer

logger = logging.getLogger(__name__)


class EmployeeEventConsumer(BaseKafkaConsumer):
    topic = settings.KAFKA_TOPIC_EMPLOYEE_EVENTS
    group_id = "employee-group"

    def handle(self, data: dict) -> None:
        event_type = data.get("event_type")
        email = data.get("email")
        if not email:
            logger.warning("Employee event without email skipped: %s", data)
            return

        builder = {
            "employee_created": self._created,
            "employee_updated": self._updated,
            "employee_deactivated": self._deactivated,
        }.get(event_type)
        if builder is None:
            logger.info("Unhandled employee event type: %s", event_type)
            return

        subject, message = builder(data)
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email])
        logger.info("'%s' e-mail sent to %s", event_type, email)

    @staticmethod
    def _created(data):
        name = data.get("name", "New Employee")
        company = data.get("company_name", "Your Company")
        login_url = data.get("login_url", settings.FRONTEND_LOGIN_URL)
        subject = f"Welcome to {company} Employee Management System"
        message = (
            f"Hi {name},\n\n"
            f"Your account has been created.\n"
            f"Login: {login_url}\n"
            f"Email: {data.get('email')}\n\n"
            f"Please change your password after logging in.\n\n"
            f"- {company} HR Team"
        )
        return subject, message

    @staticmethod
    def _updated(_data):
        return "Employee Profile Updated", (
            "Hi,\n\nYour employee profile has been updated in the system.\n"
            "If you did not request this, please contact HR.\n\n- HR Team"
        )

    @staticmethod
    def _deactivated(_data):
        return "Account Deactivated", (
            "Hi,\n\nYour employee account has been deactivated. You will no longer have access to the system.\n"
            "For questions, please contact your manager or HR.\n\n- HR Team"
        )
