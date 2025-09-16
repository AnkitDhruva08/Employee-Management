import time
import json
from confluent_kafka import Producer
from django.conf import settings

def create_producer(max_retries=10, delay=5):
    for attempt in range(max_retries):
        try:
            producer = Producer({'bootstrap.servers': settings.KAFKA_BROKER_URL})
            producer.list_topics(timeout=5)  # test connection
            print("✅ Connected to Kafka")
            return producer
        except Exception as e:
            print(f"⚠️ Kafka not ready (attempt {attempt+1}/{max_retries}): {e}")
            time.sleep(delay)
    raise Exception("❌ Could not connect to Kafka")

producer = create_producer()

def delivery_report(err, msg):
    if err:
        print(f"❌ Message delivery failed: {err}")
    else:
        print(f"✅ Message delivered to {msg.topic()} [{msg.partition()}] at offset {msg.offset()}")

def send_to_kafka(topic, message: dict):
    try:
        json_data = json.dumps(message)
        print(f"📤 Sending message to topic '{topic}': {json_data}")
        producer.produce(topic, value=json_data.encode('utf-8'), callback=delivery_report)
        producer.flush()
    except Exception as e:
        print(f"❌ Error sending message: {e}")
