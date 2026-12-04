<!-- run backend -->
docker-compose up --build
docker-compose up --build -d
python manage.py runserver ----django


Django logs:
docker logs -f django_app


Celery logs:
docker logs -f celery_worker
Django + Celery
docker-compose up django_app celery_worker




------Stop everything -----------------
docker-compose down

Remove old containers + volumes


-----------Stop system Redis---------------------------
sudo systemctl stop redis-server
sudo lsof -i :6379



-----------Step 2: Stop system PostgreSQL-----------
sudo systemctl stop postgresql
-----------Step 3: Verify-----------
sudo lsof -i :5432