"""python manage.py run_consumers  -> runs every Kafka consumer in one process."""
import threading

from django.core.management.base import BaseCommand

from core.services.kafka.consumers import CONSUMERS


class Command(BaseCommand):
    help = "Run all Kafka consumers (notifications + employee events) in one process"

    def handle(self, *args, **options):
        threads = []
        for name, consumer_cls in CONSUMERS.items():
            consumer = consumer_cls()
            t = threading.Thread(target=consumer.run, name=f"kafka-{name}", daemon=True)
            t.start()
            threads.append(t)
            self.stdout.write(self.style.SUCCESS(f"Started consumer: {name}"))
        try:
            for t in threads:
                t.join()
        except KeyboardInterrupt:
            self.stdout.write("Shutting down consumers ...")
