from django.urls import path

from .views import ProjectDetailView, ProjectListView, SkillListView

urlpatterns = [
    path("projects/", ProjectListView.as_view(), name="project-list"),
    path("projects/<slug:slug>/", ProjectDetailView.as_view(), name="project-detail"),
    path("skills/", SkillListView.as_view(), name="skill-list"),
]
