#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
until python - << END
import psycopg2, os
try:
    psycopg2.connect(
        host=os.environ["DB_HOST"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        port=os.environ["DB_PORT"],
    )
    print("PostgreSQL is ready!")
except Exception:
    raise SystemExit(1)
END
do
  sleep 1
done

echo "Running migrations..."
python manage.py migrate --noinput

echo "Creating superuser if not exists..."
python - << END
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'support_system.settings')
django.setup()

from django.contrib.auth.models import User

if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin')
    print("✓ Superuser 'admin' created (password: 'admin')")
else:
    print("✓ Superuser 'admin' already exists")
END

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "Starting Django server..."
exec gunicorn support_system.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers 4 \
  --timeout 120 \
  --access-logfile - \
  --error-logfile -
