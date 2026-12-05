"""Celery tasks for the core app (auto-discovered by backend/celery.py)."""
import logging

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def send_email_task(self, subject, message, recipient_email):
    """Send a plain-text e-mail. `recipient_email` may be a string or a list."""
    recipients = recipient_email if isinstance(recipient_email, (list, tuple)) else [recipient_email]
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, list(recipients))
        logger.info("Email '%s' sent to %s", subject, recipients)
    except Exception as exc:  # network / SMTP errors -> retry
        logger.warning("Email to %s failed: %s", recipients, exc)
        raise self.retry(exc=exc)
