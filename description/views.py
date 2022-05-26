from django.shortcuts import render

from .models import Description


def description(request):
    description = Description.objects.all()
    context = {"description": description}

    return render(request, "description.html", context)
