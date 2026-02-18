"""
URL configuration for support_system project.
"""
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

@require_http_methods(["GET"])
def health(request):
    """Health check endpoint"""
    return JsonResponse({"status": "ok"})

urlpatterns = [
    path('health/', health),
    path('admin/', admin.site.urls),
    path('api/tickets/', include('tickets.urls')),
]
