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
