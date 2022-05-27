from django.shortcuts import render

from .models import Description


def description(request):
    # here as we only include my details, filter for them here
    description = Description.objects.get(first_name="David")
    context = {"description": description}

    return render(request, "description.html", context)
