"""
WSGI config for support_system project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'support_system.settings')

application = get_wsgi_application()
