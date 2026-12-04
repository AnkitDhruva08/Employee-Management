"""python manage.py run_employee_consumer  -> sends employee lifecycle e-mails."""
from django.core.management.base import BaseCommand

from core.services.kafka.consumers import EmployeeEventConsumer


class Command(BaseCommand):
    help = "Run the Kafka consumer for the 'employee-events' topic"

    def handle(self, *args, **options):
        EmployeeEventConsumer().run()
