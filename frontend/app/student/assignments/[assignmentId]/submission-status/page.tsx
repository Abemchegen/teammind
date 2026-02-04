"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CheckCircle,
  Link as LinkIcon,
  FileText,
  Clock,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Submission {
  id: string;
  assignment_id: string;
  student_id: string | null;
  group_id: string | null;
  submission_type: "link" | "file";
  submission_content: string;
  submitted_at: string;
  grade?: string;
  feedback?: string;
}

export default function SubmissionStatus() {
  const params = useParams();
  const assignmentId = params.assignmentId as string;
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No authentication token found");
          return;
        }

        const response = await fetch(
          `http://localhost:8006/assignments/${assignmentId}/my-submission`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setSubmission(data);
        } else if (response.status === 404) {
          setError("No submission found for this assignment");
        } else {
          setError("Failed to fetch submission details");
        }
      } catch (err) {
        console.error("Error fetching submission:", err);
        setError("Network error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchSubmission();
  }, [assignmentId]);

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="mt-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading submission details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="mt-8 text-center">
          <div className="w-16 h-16 text-red-500 mx-auto mb-4">⚠️</div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Error</h1>
          <p className="text-muted-foreground mb-8">{error}</p>
          <Link href={`/student/assignments/${assignmentId}`}>
            <Button>Back to Assignment</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="mt-8 text-center">
          <div className="w-16 h-16 text-orange-500 mx-auto mb-4">📝</div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            No Submission Found
          </h1>
          <p className="text-muted-foreground mb-8">
            You haven't submitted this assignment yet.
          </p>
          <Link href={`/student/assignments/${assignmentId}/submit`}>
            <Button>Submit Assignment</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mt-8 text-center">
        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Submission Successful!
        </h1>
        <p className="text-muted-foreground mb-8">
          Your assignment has been submitted. Your teacher will review it soon.
        </p>

        <Card className="p-6 text-left mb-6">
          <h3 className="font-semibold text-foreground mb-4">
            Submission Details
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              {submission.submission_type === "link" ? (
                <LinkIcon className="w-5 h-5 text-blue-500" />
              ) : (
                <FileText className="w-5 h-5 text-green-500" />
              )}
              <div className="flex-1">
                <p className="font-medium text-sm text-foreground">
                  {submission.submission_type === "link"
                    ? "Link Submission"
                    : "File Submission"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Submitted on{" "}
                  {new Date(submission.submitted_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                {submission.grade ? (
                  <div className="flex items-center gap-1 text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="font-semibold">
                      Grade: {submission.grade}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-orange-600">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Pending Review</span>
                  </div>
                )}
              </div>
            </div>

            {submission.submission_type === "link" ? (
              <div className="p-3 border rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">
                  Submitted Link:
                </p>
                <a
                  href={submission.submission_content}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline break-all"
                >
                  {submission.submission_content}
                </a>
              </div>
            ) : (
              <div className="p-3 border rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">
                  Submitted File:
                </p>
                <a
                  href={`http://localhost:8006/submissions/files/${submission.submission_content
                    .split("\\")
                    .pop()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Download your submission
                </a>
              </div>
            )}

            {submission.feedback && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium text-blue-900">
                    Teacher Feedback
                  </p>
                </div>
                <p className="text-sm text-blue-800 whitespace-pre-wrap">
                  {submission.feedback}
                </p>
              </div>
            )}
          </div>
        </Card>

        <div className="flex gap-4">
          <Link
            href={`/student/assignments/${assignmentId}`}
            className="flex-1"
          >
            <Button variant="outline" className="w-full">
              View Assignment
            </Button>
          </Link>
          <Link href="/student/dashboard" className="flex-1">
            <Button className="w-full">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
