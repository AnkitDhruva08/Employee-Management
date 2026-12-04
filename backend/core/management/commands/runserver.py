"""`python manage.py runserver` defaults to port 8181 (override with BACKEND_PORT)."""
from decouple import config
from django.contrib.staticfiles.management.commands.runserver import Command as StaticRunserverCommand


class Command(StaticRunserverCommand):
    default_port = config("BACKEND_PORT", default="8181")
