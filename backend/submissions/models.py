from django.db import models


class Submission(models.Model):
    class GradeLevel(models.TextChoices):
        GRADE_1 = "grade_1", "Grade 1"
        GRADE_2 = "grade_2", "Grade 2"
        GRADE_3 = "grade_3", "Grade 3"
        GRADE_4 = "grade_4", "Grade 4"
        GRADE_5 = "grade_5", "Grade 5"
        GRADE_6 = "grade_6", "Grade 6"
        GRADE_7 = "grade_7", "Grade 7"
        GRADE_8 = "grade_8", "Grade 8"
        GRADE_9 = "grade_9", "Grade 9"
        GRADE_10 = "grade_10", "Grade 10"
        GRADE_11 = "grade_11", "Grade 11"
        GRADE_12 = "grade_12", "Grade 12"

    class Gender(models.TextChoices):
        FEMALE = "female", "Female"
        MALE = "male", "Male"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        PROCESSING = "processing", "Processing"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
    
    class Extracurriculars(models.TextChoices):
        ROBOTICS = "robotics", "Robotics Club"
        CHESS = "chess", "Chess Team"
        ATHLETICS = "athletics", "Athletics"
        SCIENCE = "science", "Science Club"
        DEBATE = "debate", "Debate Club"
        INTERACT = "interact", "Interact Clubs"

    applicant_name = models.CharField(max_length=120)
    grade_level = models.CharField(max_length=32, choices=GradeLevel.choices)
    gender = models.CharField(max_length=16, choices=Gender.choices)
    activities = models.JSONField(default=list)
    image = models.ImageField(upload_to="images/", null=True, blank=True)
    document = models.FileField(upload_to="documents/", null=True, blank=True)
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PROCESSING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.applicant_name} ({self.grade_level})"
