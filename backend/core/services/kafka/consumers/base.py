"""Base class for long-running Kafka consumers (run via management commands)."""
import json
import logging
import signal
import threading

from django.conf import settings

logger = logging.getLogger(__name__)


class BaseKafkaConsumer:
    topic: str = ""
    group_id: str = ""

    def __init__(self):
        self._running = True

    def handle(self, data: dict) -> None:  # pragma: no cover - implemented by subclasses
        raise NotImplementedError

    def _stop(self, *_):
        logger.info("Stopping %s ...", self.__class__.__name__)
        self._running = False

    def run(self):
        from confluent_kafka import Consumer

        consumer = Consumer({
            "bootstrap.servers": settings.KAFKA_BROKER_URL,
            "group.id": self.group_id,
            "auto.offset.reset": "earliest",
            # topics are auto-created by the broker on first publish
            "allow.auto.create.topics": True,
        })
        consumer.subscribe([self.topic])
        if threading.current_thread() is threading.main_thread():
            signal.signal(signal.SIGTERM, self._stop)
            signal.signal(signal.SIGINT, self._stop)
        logger.info("%s listening on '%s' (%s)", self.__class__.__name__, self.topic, settings.KAFKA_BROKER_URL)

        try:
            while self._running:
                msg = consumer.poll(1.0)
                if msg is None:
                    continue
                if msg.error():
                    logger.warning("Kafka error: %s", msg.error())
                    continue
                try:
                    data = json.loads(msg.value().decode("utf-8"))
                except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                    logger.error("Skipping malformed message: %s", exc)
                    continue
                try:
                    self.handle(data)
                except Exception:
                    logger.exception("Failed to handle message %s", data)
        finally:
            consumer.close()
            logger.info("%s closed", self.__class__.__name__)
