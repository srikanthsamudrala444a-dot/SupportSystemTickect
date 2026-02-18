import json
import os
import logging
from django.db.models import Count, Q
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend
from openai import OpenAI
from .models import Ticket
from .serializers import TicketSerializer, ClassificationSerializer

logger = logging.getLogger(__name__)

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['category', 'priority', 'status']
    search_fields = ['title', 'description']
    
    def get_queryset(self):
        queryset = Ticket.objects.all().order_by('-created_at')
        return queryset
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
    
    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get aggregated ticket statistics.
        Uses database-level aggregation (Django ORM).
        """
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        
        # Calculate average tickets per day
        from django.db.models import Count
        from django.utils import timezone
        from datetime import timedelta
        
        # Get the date range of tickets
        oldest_ticket = Ticket.objects.order_by('created_at').values('created_at').first()
        newest_ticket = Ticket.objects.order_by('-created_at').values('created_at').first()
        
        if oldest_ticket and newest_ticket:
            date_range = (newest_ticket['created_at'] - oldest_ticket['created_at']).days + 1
            avg_tickets_per_day = round(total_tickets / max(date_range, 1), 2)
        else:
            avg_tickets_per_day = 0
        
        # Get priority breakdown
        priority_breakdown = {}
        for priority, _ in Ticket.PRIORITY_CHOICES:
            count = Ticket.objects.filter(priority=priority).count()
            priority_breakdown[priority] = count
        
        # Get category breakdown
        category_breakdown = {}
        for category, _ in Ticket.CATEGORY_CHOICES:
            count = Ticket.objects.filter(category=category).count()
            category_breakdown[category] = count
        
        return Response({
            'total_tickets': total_tickets,
            'open_tickets': open_tickets,
            'avg_tickets_per_day': avg_tickets_per_day,
            'priority_breakdown': priority_breakdown,
            'category_breakdown': category_breakdown,
        })
    
    @action(detail=False, methods=['post'])
    def classify(self, request):
        """
        Classify a ticket description using OpenAI API.
        Returns suggested category and priority.
        """
        serializer = ClassificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        description = serializer.validated_data.get('description', '')
        
        try:
            api_key = os.environ.get('OPENAI_API_KEY')
            if not api_key:
                logger.warning("OPENAI_API_KEY not set. Returning null suggestions.")
                return Response({
                    'category': None,
                    'priority': None,
                }, status=status.HTTP_200_OK)
            
            client = OpenAI(api_key=api_key)
            
            prompt = f"""You are a support ticket classification system. 
Analyze the following ticket description and classify it.

Return ONLY a JSON object with these fields:
- category: one of [billing, technical, account, general]
- priority: one of [low, medium, high, critical]

Do not include any other text or explanation. Only JSON.

Ticket description:
{description}"""
            
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a JSON-returning support ticket classifier."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=100,
            )
            
            response_text = response.choices[0].message.content.strip()
            
            # Parse JSON response
            classification = json.loads(response_text)
            
            category = classification.get('category')
            priority = classification.get('priority')
            
            # Validate the responses
            valid_categories = [c[0] for c in Ticket.CATEGORY_CHOICES]
            valid_priorities = [p[0] for p in Ticket.PRIORITY_CHOICES]
            
            if category not in valid_categories:
                category = None
            if priority not in valid_priorities:
                priority = None
            
            return Response({
                'category': category,
                'priority': priority,
            }, status=status.HTTP_200_OK)
        
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse LLM response as JSON: {e}")
            return Response({
                'category': None,
                'priority': None,
            }, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"LLM classification failed: {e}")
            return Response({
                'category': None,
                'priority': None,
            }, status=status.HTTP_200_OK)
