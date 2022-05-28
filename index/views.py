from django.shortcuts import render

from .models import Description


def index(request):
    # here as we only include my details, filter for them here
    description = Description.objects.get(first_name="David")
    context = {"description": description}

    return render(request, "index.html", context)
