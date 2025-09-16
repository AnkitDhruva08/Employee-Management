from kafka import KafkaProducer
from django.conf import settings  # import Django settings

producer = KafkaProducer(bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS)
print('producer ==<<>>', producer)

producer.send('notifications', b'Test message from producer')
producer.flush()
print("✅ Message sent")
