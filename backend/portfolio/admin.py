from django.contrib import admin

from .models import Project, Skill


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "year", "featured", "order")
    list_filter = ("featured", "year")
    search_fields = ("title", "tagline", "description")
    prepopulated_fields = {"slug": ("title",)}
    ordering = ("order", "-year", "title")


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "order")
    list_filter = ("category",)
    search_fields = ("name", "category")
    ordering = ("category", "order", "name")
