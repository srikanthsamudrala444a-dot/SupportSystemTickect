from rest_framework import serializers
from .models import Ticket

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = [
            'id',
            'title',
            'description',
            'category',
            'priority',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_title(self, value):
        if not value or len(value) > 200:
            raise serializers.ValidationError("Title must be between 1 and 200 characters.")
        return value
    
    def validate_description(self, value):
        if not value:
            raise serializers.ValidationError("Description is required.")
        return value

class ClassificationSerializer(serializers.Serializer):
    description = serializers.CharField(required=True, max_length=5000)
    category = serializers.CharField(required=False, allow_null=True)
    priority = serializers.CharField(required=False, allow_null=True)
