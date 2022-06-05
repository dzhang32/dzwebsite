import os

from django.db import models


class Description(models.Model):
    first_name = models.CharField(max_length=20)
    surname = models.CharField(max_length=20)
    title = models.CharField(max_length=50)
    company = models.CharField(max_length=50)
    company_url = models.URLField()
    description = models.TextField()
    github = models.URLField()
    linkedin = models.URLField()
    googlescholar = models.URLField()
    cv = models.URLField()
    img = models.FilePathField(path="/description")
    timeline_img = models.FilePathField(path="/description")

    def __str__(self):
        return " ".join([self.first_name.title(), self.surname.title()])


class Projects(models.Model):
    title = models.CharField(max_length=50)
    technologies = models.ManyToManyField("Technologies", related_name="projects")
    description = models.CharField(max_length=1000)
    github = models.URLField(blank=True, null=True)
    publication = models.URLField(blank=True, null=True)
    file = models.FilePathField(path="/projects")
    order = models.IntegerField()
    favourite = models.BooleanField(default=False)

    def file_img_vid(self) -> str:
        """Classify self.file as an image or video based on it's extension.

        This is in the Django template to determine how to insert the media for each
        project into the html.

        Returns
        -------
        str
            either "img" or "vid"
        """
        _, ext = os.path.splitext(self.file)

        if ext in [".png", ".jpg", ".svg"]:
            return "img"
        elif ext == ".m4v":
            return "vid"

    def __str__(self):
        return self.title


class Technologies(models.Model):
    name = models.CharField(max_length=50)

    def __str__(self):
        return self.name
