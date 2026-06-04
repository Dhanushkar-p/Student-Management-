from django.contrib import admin
from .models import Submission


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("id", "applicant_name", "grade_level", "status", "created_at")
    list_filter = ("status", "grade_level")
    search_fields = ("applicant_name",)
