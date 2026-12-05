"""Kafka producer.

The producer is created lazily on first use, so the API still starts (and keeps
working) when Kafka is down - events are logged and dropped instead of crashing
the request.
"""
import atexit
import json
import logging
import threading

from django.conf import settings

logger = logging.getLogger(__name__)

_producer = None
_lock = threading.Lock()


def _get_producer():
    global _producer
    if _producer is not None:
        return _producer
    with _lock:
        if _producer is None:
            from confluent_kafka import Producer

            _producer = Producer({
                "bootstrap.servers": settings.KAFKA_BROKER_URL,
                "message.timeout.ms": 10000,
            })
            atexit.register(lambda: _producer.flush(5))
            logger.info("Kafka producer created for %s", settings.KAFKA_BROKER_URL)
    return _producer


def _delivery_report(err, msg):
    if err:
        logger.error("Kafka delivery failed: %s", err)
    else:
        logger.debug("Kafka message delivered to %s [%s] @ %s", msg.topic(), msg.partition(), msg.offset())


def send_to_kafka(topic: str, message: dict) -> bool:
    """Publish `message` as JSON to `topic`. Returns True if it was queued."""
    if not settings.KAFKA_ENABLED:
        logger.debug("Kafka disabled; skipping message to %s", topic)
        return False
    try:
        producer = _get_producer()
        producer.produce(topic, value=json.dumps(message, default=str).encode("utf-8"), callback=_delivery_report)
        producer.poll(0)  # non-blocking: serve delivery callbacks, librdkafka sends in background
        return True
    except Exception as exc:
        logger.error("Could not send message to Kafka topic '%s': %s", topic, exc)
        return False
