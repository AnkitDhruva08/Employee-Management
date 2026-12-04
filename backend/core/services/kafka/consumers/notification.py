"""Stores in-app notifications published on the `notifications` topic."""
import logging

from django.conf import settings
from django.contrib.auth import get_user_model

from core.models import Notification

from .base import BaseKafkaConsumer

logger = logging.getLogger(__name__)


class NotificationConsumer(BaseKafkaConsumer):
    topic = settings.KAFKA_TOPIC_NOTIFICATIONS
    group_id = "notification-group"

    def handle(self, data: dict) -> None:
        user_id = data.get("user_id")
        if not user_id:
            logger.warning("Notification without user_id skipped: %s", data)
            return

        User = get_user_model()
        user = User.objects.filter(id=user_id).first()
        if user is None:
            logger.warning("User %s does not exist; notification skipped", user_id)
            return

        Notification.objects.create(
            user=user,
            message=data.get("message", ""),
            notification_type=data.get("type", "task"),
            url=data.get("url", ""),
            is_read=False,
        )
        logger.info("Notification saved for %s", user.email)
