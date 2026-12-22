from django.shortcuts import render

from .models import Description, Projects, Technologies


def index(request):
    # here as we only include my details, filter for them here
    description = Description.objects.get(first_name="David")
    # retrieve the projects, ordering desc order (via the "-")
    # order has the highest priority as the largest number for easier future additions
    projects = Projects.objects.order_by("order", "pk")
    technologies = Technologies.objects.order_by("name")

    context = {
        "description": description,
        "projects": projects,
        "technologies": technologies,
    }

    return render(request, "index.html", context)
