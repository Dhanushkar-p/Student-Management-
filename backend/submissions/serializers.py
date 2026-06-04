import json

from rest_framework import serializers
from .models import Submission


class SubmissionSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    document_url = serializers.SerializerMethodField()
    activities = serializers.MultipleChoiceField(
        choices=Submission.Extracurriculars.choices,
        required=False,
    )

    class Meta:
        model = Submission
        fields = [
            "id",
            "applicant_name",
            "grade_level",
            "gender",
            "activities",
            "image",
            "document",
            "status",
            "created_at",
            "updated_at",
            "image_url",
            "document_url",
        ]

    def get_image_url(self, obj: Submission) -> str | None:
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        if obj.image:
            return obj.image.url
        return None

    def get_document_url(self, obj: Submission) -> str | None:
        request = self.context.get("request")
        if obj.document and request:
            return request.build_absolute_uri(obj.document.url)
        if obj.document:
            return obj.document.url
        return None

    def validate_image(self, value):
        if value and not value.content_type.startswith("image/"):
            raise serializers.ValidationError("Only image files are allowed.")
        return value

    def validate_document(self, value):
        if not value:
            return value
        allowed = {".pdf", ".doc", ".docx"}
        name = value.name.lower()
        if not any(name.endswith(ext) for ext in allowed):
            raise serializers.ValidationError("Only PDF or Word documents are allowed.")
        return value

    def to_internal_value(self, data):
        # Handle activities sent as a JSON string (from multipart form)
        if "activities" in data and isinstance(data.get("activities"), str):
            try:
                parsed = json.loads(data["activities"])
                # Map full labels to choice values if needed
                value_map = {v: v for v, _ in Submission.Extracurriculars.choices}
                label_map = {label: v for v, label in Submission.Extracurriculars.choices}
                # Also accept frontend label strings like "Robotics Club"
                resolved = []
                for item in parsed:
                    if item in value_map:
                        resolved.append(item)
                    elif item in label_map:
                        resolved.append(label_map[item])
                    else:
                        resolved.append(item)
                data = data.copy()
                data["activities"] = resolved
            except (json.JSONDecodeError, TypeError):
                pass
        return super().to_internal_value(data)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # Always return activities as a list
        activities = ret.get("activities")
        if isinstance(activities, str):
            try:
                ret["activities"] = json.loads(activities)
            except (json.JSONDecodeError, TypeError):
                ret["activities"] = []
        elif activities is None:
            ret["activities"] = []
        else:
            ret["activities"] = list(activities)
        return ret