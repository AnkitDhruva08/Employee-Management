# EmployeeHub

EmployeeHub combines HR and work management in one workspace. HR teams handle employees, leave, attendance, holidays, events and roles. Delivery teams plan and track work in Scrum and Kanban projects: backlog, sprints, boards, issues, sub-tasks, releases and reports.

| Layer | Stack |
|-------|-------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS (our own "Cobalt & Aqua" design system, see [frontend/DESIGN.md](frontend/DESIGN.md)) |
| API | Django 5 and Django REST Framework, JWT auth (SimpleJWT) |
| Database | PostgreSQL |
| Background jobs | Celery with Redis (e-mails and other async tasks) |
| Events | Kafka (notifications and employee events), consumed by Django management commands |
| Edge (optional) | Envoy proxy |

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5177 |
| Backend API | http://localhost:8181/api |
| Django admin | http://localhost:8181/admin |
| Envoy (Docker only) | http://localhost:10000/api |

---

## 1. Project layout

```
backend/
  backend/            Django project: settings (env-driven), urls, celery app
  core/               HR domain: models, views, serializers, signals
    services/kafka/   producer and consumers (BaseKafkaConsumer)
    tasks.py          Celery tasks (send_email_task …)
    management/commands/
      runserver.py        runserver on BACKEND_PORT (8181)
      seed_data.py        reference data and an optional demo company
      run_consumers.py    all Kafka consumers in one process
  work/               Work management (projects, issues, sprints, boards …)
    models.py  services.py  api/{serializers,views,urls}.py
  docker-compose.yml  Dockerfile  envoy.yaml  .env.example
frontend/
  src/app/            App and routes (lazy-loaded pages)
  src/config/         env config (API URLs)
  src/shared/         api client, layouts (AppShell, Sidebar, Header), ui kit, hooks
  src/features/       auth · dashboard · employees · hrm/* · work · notifications · messaging · marketing
  DESIGN.md           design-system rules
```

---

## 2. Run locally (no Docker)

### Prerequisites

- Python 3.9+ and Node 20+
- PostgreSQL 14+ and Redis 6+ running locally
- Kafka (optional; without it, everything works except asynchronous notifications)

On macOS with Homebrew:

```bash
brew install postgresql@17 redis kafka
brew services start postgresql@17
brew services start redis
```

### 2.1 Backend API (port 8181)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env            # then edit the DB_* values (and SECRET_KEY)
createdb employee_management    # or create it in psql

python manage.py migrate
python manage.py seed_data      # roles, sidebar menus and the demo company (see §4)
python manage.py runserver      # → http://localhost:8181
```

> `runserver` defaults to `BACKEND_PORT` (8181), so no port argument is needed.

### 2.2 Celery worker (e-mails and background jobs)

Open a new terminal:

```bash
cd backend && source venv/bin/activate
celery -A backend worker --loglevel=info
```

With `EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend` (the default), e-mails are printed in this terminal. To run tasks inline without Redis or a worker, set `CELERY_TASK_ALWAYS_EAGER=True` (development only).

### 2.3 Kafka and consumers (notifications)

Start Kafka. The Homebrew formula runs in KRaft mode, so ZooKeeper isn't needed:

```bash
brew services start kafka        # broker on localhost:9092
```

Then run the consumers in another terminal:

```bash
cd backend && source venv/bin/activate
python manage.py run_consumers          # all consumers, one process
# or individually:
python manage.py run_kafka_consumer     # notifications topic
python manage.py run_employee_consumer  # employee-events topic
```

Topics are set in `.env` (`KAFKA_TOPIC_NOTIFICATIONS`, `KAFKA_TOPIC_EMPLOYEE_EVENTS`). The producer is non-blocking. If Kafka is down, API requests still succeed, a warning is logged and the event is skipped. Set `KAFKA_ENABLED=False` to turn Kafka off entirely.

### 2.4 Frontend (port 5177)

```bash
cd frontend
cp .env.example .env     # VITE_API_BASE_URL=http://localhost:8181/api
npm install
npm run dev              # → http://localhost:5177
```

Useful scripts: `npm run typecheck`, `npm run build` (type-check and production build), `npm run lint`.

### Summary: terminals you need

| # | Directory | Command |
|---|-----------|---------|
| 1 | backend | `python manage.py runserver` |
| 2 | backend | `celery -A backend worker --loglevel=info` |
| 3 | backend | `python manage.py run_consumers` (requires Kafka) |
| 4 | frontend | `npm run dev` |

---

## 3. Run everything with Docker

```bash
cd backend
cp .env.example .env
docker compose up --build        # add -d to run in the background
```

This starts PostgreSQL (host port **5433**), Redis, ZooKeeper, Kafka, the Django API (gunicorn on 8181, with automatic `migrate` and `seed_data --if-empty`), the Celery worker, the Kafka consumers, Envoy (10000) and the Vite frontend (5177). The compose file overrides the `*_HOST` and `*_URL` values, so the same `.env` works locally and in Docker.

```bash
docker compose logs -f django_app        # API logs
docker compose logs -f celery_worker     # worker logs (and console e-mails)
docker compose logs -f kafka_consumers   # consumer logs
docker compose up django_app celery_worker   # run only some services
docker compose down                      # stop everything
docker compose down -v                   # also remove volumes (DB data)
```

If ports 5432 or 6379 are already in use by local services, stop them (`brew services stop postgresql@17 redis`) or keep the Docker mapping (DB on 5433).

---

## 4. Demo data and logins

`python manage.py seed_data` creates the roles, the sidebar menus and the demo company **Acme Technologies**, with employees and a sample Scrum project (sprints, epics, stories, bugs).

| Role | E-mail | Password |
|------|--------|----------|
| Company (owner) | hr@acme-demo.com | Demo@1234 |
| Admin | priya.admin@acme-demo.com | Demo@1234 |
| HR | rahul.hr@acme-demo.com | Demo@1234 |
| Employee | ankit@acme-demo.com | Demo@1234 |

Options:

- `seed_data --no-demo`: create reference data only, without the demo company.
- `seed_data --if-empty`: do nothing if data already exists (used by Docker).

These are demo credentials for local development only. Don't run the demo seed in production.

---

## 5. Work management (Jira-style)

Open **Work → Projects** in the sidebar. The frontend lives in `/work`; the API lives in `/api/work/`.

- **Projects**: Scrum or Kanban template, project key (issues are numbered like `ACME-12`), lead and members, workflow statuses and labels (Settings tab).
- **Backlog** (Scrum): drag issues between the backlog and sprints, create sprints inline, start a sprint (dates and goal), complete a sprint (move open issues to the backlog or the next sprint).
- **Board**: drag cards across workflow columns, filter quickly (search, assignee, "only my issues", type, epic), group into swimlanes by assignee or epic.
- **List**: sortable table with status filters and CSV export.
- **Issues**: epics, stories, tasks, bugs and sub-tasks, with priority, story points, sprint, epic, labels, versions, components, start and due dates, rich-text description, comments, history, work log, time tracking, links (blocks / relates / duplicates / clones), attachments, watchers and a deep link (`?selectedIssue=KEY-1`).
- **Releases**: versions with progress and release or unrelease actions.
- **Summary**: status donut, priority, type and workload breakdowns, epic progress and recent activity.
- **Your work**: issues assigned to you, recently updated issues and watched issues across all projects.

Watchers and assignees are notified through Kafka.

---

## 6. Environment variables

The full lists, with comments, are in `backend/.env.example` and `frontend/.env.example`. The most important ones:

| Variable | Default | Purpose |
|----------|---------|---------|
| `BACKEND_PORT` | 8181 | Django dev server port |
| `FRONTEND_URL` | http://localhost:5177 | Links in e-mails and CORS |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_PORT` | – | PostgreSQL connection |
| `CELERY_BROKER_URL` | redis://localhost:6379/0 | Celery broker |
| `KAFKA_ENABLED` / `KAFKA_BROKER_URL` | True / localhost:9092 | Kafka producer |
| `VITE_API_BASE_URL` | http://localhost:8181/api | Frontend → API |

Never commit `.env` files; they are git-ignored.

---

## 7. Troubleshooting

- **Port 8181 or 5177 already in use**: `lsof -i :8181` shows the process using the port. Vite uses `strictPort`, so it fails instead of silently switching ports.
- **`connection refused` to Kafka**: start the broker, or set `KAFKA_ENABLED=False`. The API keeps working either way.
- **E-mails not arriving**: check the Celery worker terminal. With the console backend, mails are printed there.
- **401 Unauthorized in the UI**: the token has expired. The app redirects to `/login`.
