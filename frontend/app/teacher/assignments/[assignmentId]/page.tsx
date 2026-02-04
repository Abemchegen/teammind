"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  BookOpen,
  Download,
  Edit,
  Trash2,
  Plus,
  FileText,
  Link as LinkIcon,
  Users,
  Calendar,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface Assignment {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

interface Submission {
  id: string;
  assignment_id: string;
  student_id?: string;
  student_name?: string;
  group_id?: string;
  group_name?: string;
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

export default function TeacherAssignmentDetail() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.assignmentId as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("submissions");

  // Resource dialog state
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [resourceType, setResourceType] = useState<"link" | "file">("link");
  const [resourceName, setResourceName] = useState("");
  const [resourceContent, setResourceContent] = useState("");
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [addingResource, setAddingResource] = useState(false);

  // Grading dialog state
  const [gradingDialogOpen, setGradingDialogOpen] = useState(false);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(
    null
  );
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");
  const [grading, setGrading] = useState(false);

  useEffect(() => {
    fetchAssignmentData();
  }, [assignmentId]);

  const fetchAssignmentData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      // Fetch assignment details
      const assignmentResponse = await fetch(
        `http://localhost:8006/assignments/${assignmentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (assignmentResponse.ok) {
        const assignmentData = await assignmentResponse.json();
        setAssignment(assignmentData);
      } else if (assignmentResponse.status === 401) {
        router.push("/auth/login");
        return;
      }

      // Fetch submissions
      const submissionsResponse = await fetch(
        `http://localhost:8006/assignments/${assignmentId}/submissions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (submissionsResponse.ok) {
        const submissionsData = await submissionsResponse.json();
        setSubmissions(submissionsData);
      }

      // Fetch resources
      const resourcesResponse = await fetch(
        `http://localhost:8006/assignments/${assignmentId}/resources`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (resourcesResponse.ok) {
        const resourcesData = await resourcesResponse.json();
        setResources(resourcesData);
      }
    } catch (error) {
      console.error("Error fetching assignment data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddResource = async () => {
    if (!resourceName.trim()) {
      alert("Please enter a resource name");
      return;
    }

    if (resourceType === "file" && !resourceFile) {
      alert("Please select a file");
      return;
    }

    if (resourceType === "link" && !resourceContent.trim()) {
      alert("Please enter a URL");
      return;
    }

    setAddingResource(true);

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("resource_type", resourceType);
      formData.append("resource_name", resourceName.trim());

      if (resourceType === "file" && resourceFile) {
        formData.append("file", resourceFile);
      } else if (resourceType === "link") {
        formData.append("resource_content", resourceContent.trim());
      }

      const response = await fetch(
        `http://localhost:8006/assignments/${assignmentId}/resources`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        const newResource = await response.json();
        setResources([...resources, newResource]);
        setResourceDialogOpen(false);
        setResourceName("");
        setResourceContent("");
        setResourceFile(null);
        alert("Resource added successfully!");
      } else {
        const error = await response.json();
        alert(`Failed to add resource: ${error.detail || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error adding resource:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setAddingResource(false);
    }
  };

  const handleGradeSubmission = async () => {
    if (!currentSubmission) return;

    setGrading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:8006/submissions/${currentSubmission.id}/grade`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            grade: grade.trim() || null,
            feedback: feedback.trim() || null,
          }),
        }
      );

      if (response.ok) {
        // Update the submission in the local state
        setSubmissions(
          submissions.map((sub) =>
            sub.id === currentSubmission.id
              ? {
                  ...sub,
                  grade: grade.trim() || undefined,
                  feedback: feedback.trim() || undefined,
                }
              : sub
          )
        );
        setGradingDialogOpen(false);
        setGrade("");
        setFeedback("");
        setCurrentSubmission(null);
        alert("Submission graded successfully!");
      } else {
        const error = await response.json();
        alert(`Failed to grade submission: ${error.detail || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error grading submission:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setGrading(false);
    }
  };

  const openGradingDialog = (submission: Submission) => {
    setCurrentSubmission(submission);
    setGrade(submission.grade || "");
    setFeedback(submission.feedback || "");
    setGradingDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSubmissionStats = () => {
    const total = submissions.length;
    const graded = submissions.filter((s) => s.grade).length;
    const pending = total - graded;
    return { total, graded, pending };
  };

  const handleDeleteAssignment = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this assignment? This will also delete all submissions and cannot be undone."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8006/assignments/${assignmentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        alert("Assignment deleted successfully!");
        router.push("/teacher/assignments/list");
      } else {
        const error = await response.json();
        alert(
          `Failed to delete assignment: ${error.detail || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error deleting assignment:", error);
      alert("Network error occurred. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading assignment...</p>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Assignment not found
          </h2>
          <p className="text-muted-foreground mb-4">
            The assignment you're looking for doesn't exist or you don't have
            permission to view it.
          </p>
          <Link href="/teacher/assignments/list">
            <Button>Back to Assignments</Button>
          </Link>
        </div>
      </div>
    );
  }

  const stats = getSubmissionStats();

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">TeamMind</span>
          </div>
          <Button
            onClick={() => {
              localStorage.removeItem("token");
              router.push("/auth/login");
            }}
          >
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link href="/teacher/assignments/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <div className="flex items-center justify-between mt-4 mb-2">
          <h1 className="text-3xl font-bold text-foreground">
            {assignment.title}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(`/teacher/assignments/${assignmentId}/edit`)
              }
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteAssignment}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-6 text-muted-foreground mb-8">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>
              Due:{" "}
              {assignment.due_date
                ? formatDate(assignment.due_date)
                : "No due date"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{stats.total} submissions</span>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList>
            <TabsTrigger value="submissions">
              Submissions ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="resources">
              Resources ({resources.length})
            </TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="submissions">
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <Card className="p-8 text-center">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No submissions yet
                  </h3>
                  <p className="text-muted-foreground">
                    Students haven't submitted this assignment yet.
                  </p>
                </Card>
              ) : (
                submissions.map((submission) => (
                  <Card key={submission.id} className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {submission.submission_type === "link" ? (
                            <LinkIcon className="w-4 h-4 text-blue-500" />
                          ) : (
                            <FileText className="w-4 h-4 text-green-500" />
                          )}
                          <p className="font-semibold text-foreground">
                            {submission.student_name
                              ? submission.student_name
                              : submission.group_name
                              ? submission.group_name
                              : submission.student_id
                              ? `Student ${submission.student_id}`
                              : `Group ${submission.group_id}`}
                          </p>
                          <div className="flex items-center gap-2">
                            {submission.group_id && submission.student_id && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                Group submission
                              </span>
                            )}
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                submission.grade
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {submission.grade ? "Graded" : "Pending Review"}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Submitted on {formatDate(submission.submitted_at)}
                        </p>
                        <div className="text-sm">
                          {submission.submission_type === "link" ? (
                            <a
                              href={submission.submission_content}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {submission.submission_content}
                            </a>
                          ) : (
                            <a
                              href={`http://localhost:8006/submissions/files/${submission.submission_content
                                .split("\\")
                                .pop()}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              Download submission file
                            </a>
                          )}
                        </div>
                        {submission.feedback && (
                          <div className="mt-2 p-3 bg-muted rounded-lg">
                            <p className="text-sm font-medium text-foreground mb-1">
                              Feedback:
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {submission.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="flex flex-col items-end gap-1">
                            {submission.grade ? (
                              <p className="text-lg font-bold text-green-600">
                                Grade: {submission.grade}
                              </p>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                  Under Review
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openGradingDialog(submission)}
                          >
                            {submission.grade ? "Update Grade" : "Grade"}
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="resources">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Assignment Resources</h3>
              <Dialog
                open={resourceDialogOpen}
                onOpenChange={setResourceDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Resource
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Resource</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Resource Type</Label>
                      <Tabs
                        value={resourceType}
                        onValueChange={(value) =>
                          setResourceType(value as "link" | "file")
                        }
                      >
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="link">Link</TabsTrigger>
                          <TabsTrigger value="file">File</TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>
                    <div>
                      <Label htmlFor="resourceName">Resource Name</Label>
                      <Input
                        id="resourceName"
                        placeholder="Enter resource name"
                        value={resourceName}
                        onChange={(e) => setResourceName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="resourceContent">
                        {resourceType === "link" ? "URL" : "File"}
                      </Label>
                      {resourceType === "link" ? (
                        <Input
                          id="resourceContent"
                          placeholder="https://example.com"
                          value={resourceContent}
                          onChange={(e) => setResourceContent(e.target.value)}
                        />
                      ) : (
                        <Input
                          id="resourceFile"
                          type="file"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            setResourceFile(file || null);
                            if (file && !resourceName.trim()) {
                              setResourceName(file.name);
                            }
                          }}
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                        />
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAddResource}
                        disabled={addingResource}
                        className="flex-1"
                      >
                        {addingResource ? "Adding..." : "Add Resource"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setResourceDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {resources.length === 0 ? (
                <Card className="p-8 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No resources added
                  </h3>
                  <p className="text-muted-foreground">
                    Add links or files to help students with this assignment.
                  </p>
                </Card>
              ) : (
                resources.map((resource) => (
                  <Card key={resource.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {resource.resource_type === "link" ? (
                          <LinkIcon className="w-5 h-5 text-blue-500" />
                        ) : (
                          <FileText className="w-5 h-5 text-green-500" />
                        )}
                        <div>
                          <p className="font-medium text-foreground">
                            {resource.resource_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {resource.resource_type === "link" ? (
                              <a
                                href={resource.resource_content}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                {resource.resource_content}
                              </a>
                            ) : (
                              <a
                                href={`http://localhost:8006/resources/files/${resource.resource_content
                                  .split("\\")
                                  .pop()}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                Download {resource.resource_name}
                              </a>
                            )}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="details">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Assignment Description
              </h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {assignment.description}
              </p>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Total Submissions
                </h3>
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
              </Card>
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Graded</h3>
                <p className="text-3xl font-bold text-green-500">
                  {stats.graded}
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Pending Review
                </h3>
                <p className="text-3xl font-bold text-orange-500">
                  {stats.pending}
                </p>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Grading Dialog */}
      <Dialog open={gradingDialogOpen} onOpenChange={setGradingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="grade">Grade</Label>
              <Input
                id="grade"
                placeholder="e.g., A, B+, 85%"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="feedback">Feedback (Optional)</Label>
              <Textarea
                id="feedback"
                placeholder="Provide feedback for the student..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleGradeSubmission}
                disabled={grading}
                className="flex-1"
              >
                {grading ? "Saving..." : "Save Grade"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setGradingDialogOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
