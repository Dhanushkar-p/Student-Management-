from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import Submission
from .serializers import SubmissionSerializer


class SubmissionViewSet(viewsets.ModelViewSet):
    queryset = Submission.objects.all().order_by("-created_at")
    serializer_class = SubmissionSerializer
    parser_classes = (FormParser, MultiPartParser, JSONParser)  # JSONParser added — fixes status PATCH

    @action(detail=False, methods=["get"])
    def summary(self, request):
        counts = {status: 0 for status, _ in Submission.Status.choices}
        for item in self.queryset.values("status"):
            counts[item["status"]] += 1
        return Response(counts)