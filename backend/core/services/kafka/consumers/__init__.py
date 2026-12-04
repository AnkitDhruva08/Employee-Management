from .employee import EmployeeEventConsumer
from .notification import NotificationConsumer

CONSUMERS = {
    "notifications": NotificationConsumer,
    "employee-events": EmployeeEventConsumer,
}

__all__ = ["CONSUMERS", "EmployeeEventConsumer", "NotificationConsumer"]
