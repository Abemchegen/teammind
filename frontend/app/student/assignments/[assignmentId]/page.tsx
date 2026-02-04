"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Calendar,
  Clock,
  FileText,
  Link as LinkIcon,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface Assignment {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  due_date?: string;
  created_at: string;
}

interface Submission {
  id: string;
  assignment_id: string;
  student_id: string | null;
  group_id: string | null;
  submission_type: string;
  submission_content: string;
  submitted_at: string;
  grade?: string;
  feedback?: string;
}

interface Resource {
  id: string;
  assignment_id: string;
  resource_type: string;
  resource_content: string;
  resource_name: string;
  uploaded_by: string;
  created_at: string;
}

export default function AssignmentDetail() {
  const params = useParams();
  const assignmentId = params.assignmentId as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (assignmentId) {
      fetchAssignmentData();
    }
  }, [assignmentId]);

  const fetchAssignmentData = async () => {
    try {
      const token = localStorage.getItem("token");

      // Fetch assignment details
      const assignmentRes = await fetch(
        `http://localhost:8006/assignments/${assignmentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (assignmentRes.ok) {
        const assignmentData = await assignmentRes.json();
        setAssignment(assignmentData);
      }

      // Fetch user's submission
      try {
        const submissionRes = await fetch(
          `http://localhost:8006/assignments/${assignmentId}/my-submission`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (submissionRes.ok) {
          const submissionData = await submissionRes.json();
          setSubmission(submissionData);
        }
      } catch (error) {
        // No submission yet, that's fine
      }

      // Fetch assignment resources
      const resourcesRes = await fetch(
        `http://localhost:8006/assignments/${assignmentId}/resources`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (resourcesRes.ok) {
        const resourcesData = await resourcesRes.json();
        setResources(resourcesData);
      }
    } catch (error) {
      console.error("Failed to fetch assignment data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = () => {
    if (!assignment) return "loading";

    if (submission) {
      if (submission.grade) return "graded";
      return "submitted";
    }

    const now = new Date();
    const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;

    if (!dueDate) return "no-due-date";
    if (now > dueDate) return "overdue";
    return "pending";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "graded":
        return "text-green-600 bg-green-50";
      case "submitted":
        return "text-blue-600 bg-blue-50";
      case "overdue":
        return "text-red-600 bg-red-50";
      case "pending":
        return "text-orange-600 bg-orange-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "graded":
        return "Graded";
      case "submitted":
        return "Submitted";
      case "overdue":
        return "Overdue";
      case "pending":
        return "In Progress";
      case "no-due-date":
        return "No Due Date";
      default:
        return "Unknown";
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Assignment not found</p>
          <Link href="/student/assignments/list">
            <Button className="mt-4">Back to Assignments</Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = getStatus();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link href="/student/assignments/list">
            <Button variant="ghost">Back</Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground mt-2">
            {assignment.title}
          </h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Created {new Date(assignment.created_at).toLocaleDateString()}
            </div>
            {assignment.due_date && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Due {new Date(assignment.due_date).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground mb-2">Status</p>
          <p
            className={`text-lg font-semibold px-3 py-1 rounded capitalize ${getStatusColor(
              status
            )}`}
          >
            {getStatusText(status)}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Tabs defaultValue="overview" className="md:col-span-2">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Description
              </h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {assignment.description}
              </p>
            </Card>

            {submission && (
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-4">
                  {submission.group_id ? "Group Submission" : "Your Submission"}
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
                      {submission.group_id && (
                        <p className="text-xs text-muted-foreground">
                          Group submission
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      {submission.grade ? (
                        <div className="text-green-600 font-semibold">
                          Grade: {submission.grade}
                        </div>
                      ) : (
                        <div className="text-orange-600 text-sm">
                          Pending Review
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
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="resources" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Assignment Resources
              </h3>
              {resources.length === 0 ? (
                <p className="text-muted-foreground">No resources available</p>
              ) : (
                <div className="space-y-3">
                  {resources.map((resource) => (
                    <div
                      key={resource.id}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      {resource.resource_type === "link" ? (
                        <LinkIcon className="w-5 h-5 text-blue-500" />
                      ) : (
                        <FileText className="w-5 h-5 text-green-500" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {resource.resource_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {resource.resource_type === "link" ? (
                            <a
                              href={resource.resource_content}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {resource.resource_content}
                            </a>
                          ) : (
                            resource.resource_content
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="feedback">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Teacher Feedback
              </h3>
              {submission?.feedback ? (
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">
                      {submission.feedback}
                    </p>
                  </div>
                  {submission.grade && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="font-medium">
                        Grade: {submission.grade}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No feedback yet</p>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
