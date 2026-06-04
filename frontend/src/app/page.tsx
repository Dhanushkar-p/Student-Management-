"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

const gradeLevels = [
  { value: "grade_1", label: "Grade 1" },
  { value: "grade_2", label: "Grade 2" },
  { value: "grade_3", label: "Grade 3" },
  { value: "grade_4", label: "Grade 4" },
  { value: "grade_5", label: "Grade 5" },
  { value: "grade_6", label: "Grade 6" },
  { value: "grade_7", label: "Grade 7" },
  { value: "grade_8", label: "Grade 8" },
  { value: "grade_9", label: "Grade 9" },
  { value: "grade_10", label: "Grade 10" },
  { value: "grade_11", label: "Grade 11" },
  { value: "grade_12", label: "Grade 12" },
];

const genders = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
];

const activities = [
  "robotics",
  "chess",
  "athletics",
  "science",
  "debate",
  "interact",
];

const activityLabels: Record<string, string> = {
  robotics: "Robotics Club",
  chess: "Chess Team",
  athletics: "Athletics",
  science: "Science Club",
  debate: "Debate Club",
  interact: "Interact Clubs",
};

const statusOptions = [
  { value: "processing", label: "Processing" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

type Submission = {
  id: number;
  applicant_name: string;
  grade_level: string;
  gender: string;
  activities: string[] | string;
  status: string;
  image_url?: string | null;
  document_url?: string | null;
};

type Summary = Record<string, number>;

function parseActivities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => {
        if (typeof item === "string") {
          const trimmed = item.trim();

          if (
            (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
            (trimmed.startsWith('"[') && trimmed.endsWith(']"'))
          ) {
            try {
              const normalized = trimmed.startsWith('"')
                ? JSON.parse(trimmed)
                : trimmed;

              const jsonReady = normalized.replace(/'/g, '"');
              const parsed = JSON.parse(jsonReady);

              return Array.isArray(parsed) ? parsed.map(String) : [String(item)];
            } catch {
              return [String(item)];
            }
          }

          return [trimmed];
        }

        return [String(item)];
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(String).filter(Boolean);
      }
    } catch {}

    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed.replace(/'/g, '"'));
        if (Array.isArray(parsed)) {
          return parsed.map(String).filter(Boolean);
        }
      } catch {}
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export default function Home() {
  const [submissions, setSubmissions] = React.useState<Submission[]>([]);
  const [summary, setSummary] = React.useState<Summary>({
    processing: 0,
    accepted: 0,
    rejected: 0,
  });

  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [applicantName, setApplicantName] = React.useState("");
  const [gradeLevel, setGradeLevel] = React.useState("");
  const [gender, setGender] = React.useState("");
  const [selectedActivities, setSelectedActivities] = React.useState<string[]>([]);
  const [status, setStatus] = React.useState("processing");

  const [formError, setFormError] = React.useState("");
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [documentFile, setDocumentFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = React.useState<string | null>(null);
  const [existingDocumentUrl, setExistingDocumentUrl] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const loadSubmissions = React.useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/submissions/`);
      if (!response.ok) return;

      const data = (await response.json()) as Submission[];
      const normalized = data.map((submission) => ({
        ...submission,
        activities: parseActivities(submission.activities),
      }));

      setSubmissions(normalized);
    } catch {
      setSubmissions([]);
    }
  }, []);

  const loadSummary = React.useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/submissions/summary/`);
      if (!response.ok) return;

      const data = (await response.json()) as Summary;
      setSummary(data);
    } catch {
      setSummary({
        processing: 0,
        accepted: 0,
        rejected: 0,
      });
    }
  }, []);

  React.useEffect(() => {
    loadSubmissions();
    loadSummary();
  }, [loadSubmissions, loadSummary]);

  React.useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const resetForm = () => {
    setEditingId(null);
    setApplicantName("");
    setGradeLevel("");
    setGender("");
    setSelectedActivities([]);
    setStatus("processing");
    setFormError("");
    setImageFile(null);
    setDocumentFile(null);
    setImagePreview(null);
    setExistingImageUrl(null);
    setExistingDocumentUrl(null);
  };

  const toggleActivity = (activity: string) => {
    setSelectedActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((item) => item !== activity)
        : [...prev, activity]
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("applicant_name", applicantName);
      payload.append("grade_level", gradeLevel);
      payload.append("gender", gender);
      payload.append("status", status);

      selectedActivities.forEach((activity) => {
        payload.append("activities", activity);
      });

      if (imageFile) {
        payload.append("image", imageFile);
      }

      if (documentFile) {
        payload.append("document", documentFile);
      }

      const url = editingId
        ? `${API_BASE_URL}/submissions/${editingId}/`
        : `${API_BASE_URL}/submissions/`;

      const method = editingId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        body: payload,
      });

      if (response.ok) {
        await loadSubmissions();
        await loadSummary();
        resetForm();
      } else {
        const errorText = await response.text();
        setFormError(`Error ${response.status}: ${errorText}`);
      }
    } catch {
      setFormError("Network error. Please check your backend connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (submission: Submission) => {
    setEditingId(submission.id);
    setApplicantName(submission.applicant_name);
    setGradeLevel(submission.grade_level);
    setGender(submission.gender);
    setSelectedActivities(parseActivities(submission.activities));
    setStatus(submission.status);
    setExistingImageUrl(submission.image_url ?? null);
    setExistingDocumentUrl(submission.document_url ?? null);
    setImageFile(null);
    setDocumentFile(null);
    setImagePreview(null);
    setFormError("");
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/submissions/${id}/`, {
        method: "DELETE",
      });

      if (response.ok) {
        await loadSubmissions();
        await loadSummary();
      }
    } catch {
      setFormError("Failed to delete submission.");
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/submissions/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        await loadSubmissions();
        await loadSummary();
      }
    } catch {
      setFormError("Failed to update status.");
    }
  };

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.3em] text-[hsl(var(--accent))]">
            Northbridge Academy
          </p>
          <h1 className="text-4xl font-semibold sm:text-5xl">
            Student Admissions Intake
          </h1>
          <p className="max-w-2xl text-sm text-[hsl(var(--muted-foreground))]">
            Capture applicant information, upload supporting documents, and
            review enrollment status in a single workspace.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {statusOptions.map((item) => (
            <Card key={item.value} className="border-none">
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-[0.2em]">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">
                  {summary[item.value] ?? 0}
                </p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <Card className="border-none">
            <CardHeader>
              <CardTitle>
                {editingId ? "Edit Applicant" : "Applicant Form"}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="applicantName">Applicant name</Label>
                  <Input
                    id="applicantName"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Avery Morgan"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gradeLevel">Grade level</Label>
                  <select
                    id="gradeLevel"
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    required
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="" disabled>
                      Select a grade
                    </option>
                    {gradeLevels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {genders.map((item) => (
                      <label
                        key={item.value}
                        className="flex cursor-pointer items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm"
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={item.value}
                          checked={gender === item.value}
                          onChange={(e) => setGender(e.target.value)}
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Extracurriculars</Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {activities.map((activity) => (
                      <label
                        key={activity}
                        className="flex cursor-pointer items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={selectedActivities.includes(activity)}
                          onChange={() => toggleActivity(activity)}
                        />
                        {activityLabels[activity]}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="imageUpload">Profile image</Label>
                    <Input
                      id="imageUpload"
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setImageFile(e.target.files?.[0] ?? null)
                      }
                    />

                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-32 w-32 rounded-lg object-cover"
                      />
                    ) : existingImageUrl ? (
                      <img
                        src={existingImageUrl}
                        alt="Existing"
                        className="h-32 w-32 rounded-lg object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="documentUpload">Supporting document</Label>
                    <Input
                      id="documentUpload"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) =>
                        setDocumentFile(e.target.files?.[0] ?? null)
                      }
                    />

                    {existingDocumentUrl && (
                      <a
                        className="text-xs text-[hsl(var(--accent))] underline"
                        href={existingDocumentUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View current document
                      </a>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {statusOptions.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting
                      ? "Saving..."
                      : editingId
                      ? "Update submission"
                      : "Submit application"}
                  </Button>

                  {editingId && (
                    <Button
                      type="button"
                      className="bg-gray-200 text-black hover:bg-gray-300"
                      onClick={resetForm}
                    >
                      Cancel edit
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-none">
            <CardHeader>
              <CardTitle>Submissions</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {submissions.length === 0 ? (
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  No submissions yet. Add the first application using the form.
                </p>
              ) : (
                submissions.map((submission) => {
                  const normalizedActivities = parseActivities(
                    submission.activities
                  );

                  return (
                    <div
                      key={submission.id}
                      className="space-y-3 rounded-xl border bg-white p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">
                            {submission.applicant_name}
                          </p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {gradeLevels.find(
                              (level) => level.value === submission.grade_level
                            )?.label ?? submission.grade_level}
                            {" · "}
                            {submission.gender}
                          </p>
                        </div>

                        <Badge className="bg-[hsl(var(--accent))] text-white">
                          {submission.status}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        {normalizedActivities.map((activity) => (
                          <span
                            key={activity}
                            className="rounded-full bg-[hsl(var(--muted))] px-2 py-1"
                          >
                            {activityLabels[activity] ?? activity}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          className="bg-white text-black shadow-none hover:bg-gray-100"
                          onClick={() => handleEdit(submission)}
                        >
                          Edit
                        </Button>

                        <Button
                          type="button"
                          className="bg-white text-black shadow-none hover:bg-gray-100"
                          onClick={() => handleDelete(submission.id)}
                        >
                          Delete
                        </Button>

                        <select
                          value={submission.status}
                          onChange={(e) =>
                            handleStatusChange(submission.id, e.target.value)
                          }
                          className="ml-auto max-w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          {statusOptions.map((item) => (
                            <option key={item.value} value={item.value}>
                              {item.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}