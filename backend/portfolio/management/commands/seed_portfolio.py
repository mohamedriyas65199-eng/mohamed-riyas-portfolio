from django.core.management.base import BaseCommand

from portfolio.models import Project, Skill


SKILLS_BY_CATEGORY = {
    "Languages": ["Java", "JavaScript", "SQL"],
    "Frontend": ["HTML", "CSS", "JavaScript"],
    "Backend": ["Django", "REST APIs", "Java Full Stack"],
    "Database": ["PostgreSQL", "SQL"],
    "Tools": ["Git", "GitHub", "Vercel", "Netlify", "Render"],
}

PROJECTS = [
    {
        "title": "Smart Expense and Subscription Tracker",
        "slug": "smart-expense-and-subscription-tracker",
        "tagline": "Full-stack personal finance app with recurring bill detection and budget analytics.",
        "description": "Full-stack personal finance app with recurring bill detection and budget analytics.",
        "highlights": [
            "Records/categorises income & expenses in real time",
            "Detects recurring bills and flags upcoming payments",
            "Monthly budget views compare spending vs targets by category",
        ],
        "tech_stack": ["Java Full Stack", "SQL", "HTML", "CSS", "JavaScript"],
        "github_url": "",
        "live_url": "",
        "year": 2026,
        "featured": True,
        "order": 1,
    },
]


class Command(BaseCommand):
    help = "Seed the database with portfolio skills and projects (idempotent)."

    def handle(self, *args, **options):
        skill_count = 0
        for category, names in SKILLS_BY_CATEGORY.items():
            for order, name in enumerate(names, start=1):
                Skill.objects.update_or_create(
                    name=name,
                    category=category,
                    defaults={"order": order},
                )
                skill_count += 1

        project_count = 0
        for project_data in PROJECTS:
            slug = project_data["slug"]
            defaults = {k: v for k, v in project_data.items() if k != "slug"}
            Project.objects.update_or_create(slug=slug, defaults=defaults)
            project_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {skill_count} skills and {project_count} project(s)."
            )
        )
