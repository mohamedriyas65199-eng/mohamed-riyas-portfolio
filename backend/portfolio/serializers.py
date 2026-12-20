from rest_framework import serializers

from .models import Project, Skill


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            "id",
            "title",
            "slug",
            "tagline",
            "description",
            "highlights",
            "tech_stack",
            "github_url",
            "live_url",
            "year",
            "featured",
            "order",
        ]


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = [
            "id",
            "name",
            "category",
            "order",
        ]
