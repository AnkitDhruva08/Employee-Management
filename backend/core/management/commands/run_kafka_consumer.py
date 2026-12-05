"""python manage.py run_kafka_consumer  -> stores in-app notifications."""
from django.core.management.base import BaseCommand

from core.services.kafka.consumers import NotificationConsumer


class Command(BaseCommand):
    help = "Run the Kafka consumer for the 'notifications' topic"

    def handle(self, *args, **options):
        NotificationConsumer().run()
