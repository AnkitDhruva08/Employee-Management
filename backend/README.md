# EmployeeHub backend

The full setup guide (local and Docker, Celery, Kafka, demo logins) is in the [root README](../README.md).

Quick start:

```bash
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate && python manage.py seed_data
python manage.py runserver                       # :8181
celery -A backend worker --loglevel=info         # second terminal
python manage.py run_consumers                   # third terminal (needs Kafka)
```

Docker: `docker compose up --build`

Apps:

- `core`: HR domain (company, employees, leave, attendance, holidays, events, roles, notifications), the Kafka producer and consumers (`core/services/kafka`), and Celery tasks (`core/tasks.py`).
- `work`: work management (projects, workflow, sprints, issues, comments, links, work logs, releases). Business logic lives in `work/services.py` and the REST API in `work/api/`, mounted at `/api/work/`.
