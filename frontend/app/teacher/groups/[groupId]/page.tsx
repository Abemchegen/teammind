"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckSquare } from "lucide-react";
import Link from "next/link";
import { Label } from "@/components/ui/label";

interface Group {
  id: string;
  name: string;
  description: string;
  creator_id: string;
  created_at: string;
  member_count: number;
}

interface Member {
  userId: string;
  groupId: string;
  role: string;
  joinedAt: string;
  userName: string;
}

interface Task {
  id: string;
  group_id: string;
  title: string;
  description: string | null;
  created_by: string;
  assigned_to: string | null;
  due_date: string | null;
  status: "open" | "in_progress" | "completed";
  created_at: string;
  updated_at: string;
}

export default function TeacherGroupDetail() {
  const params = useParams();
  const groupId = params.groupId as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGroupDetails();
    fetchGroupMembers();
    fetchTasks();
    fetchCurrentUser();
  }, [groupId]);

  const fetchGroupDetails = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:8002/groups/${groupId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setGroup(data);
      } else {
        setError("Failed to load group details");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const fetchGroupMembers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8002/groups/${groupId}/members`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setMembers(data);
      }
    } catch (err) {
      // Members fetch failure doesn't block the page
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8002/groups/${groupId}/tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (err) {
      // Tasks fetch failure doesn't block the page
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/validate-token?token=${token}`,
        {
          method: "GET",
        }
      );
      if (response.ok) {
        const data = await response.json();
        // Fetch full user details
        const userResponse = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/users/${data.user_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (userResponse.ok) {
          const userData = await userResponse.json();
          setCurrentUser(userData);
        }
      }
    } catch (err) {
      console.error("Failed to fetch current user:", err);
    }
  };

  const claimTask = async (taskId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8002/groups/${groupId}/tasks/${taskId}/claim`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        fetchTasks(); // Refresh tasks
      } else {
        console.error("Failed to claim task");
      }
    } catch (err) {
      console.error("Network error");
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    taskId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8004/tasks/${taskId}/resources`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      if (response.ok) {
        alert("Resource uploaded successfully!");
      } else {
        alert("Failed to upload resource");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Network error during upload");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-background px-6 py-8">Loading...</div>
    );
  if (error || !group)
    return (
      <div className="min-h-screen bg-background px-6 py-8 text-red-500">
        {error || "Group not found"}
      </div>
    );
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link href="/teacher/groups/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">
          {group.name}
        </h1>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Group Information
              </h3>
              <p className="text-muted-foreground">{group.description}</p>
            </Card>
          </TabsContent>

          <TabsContent value="members">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Members ({members.length})
              </h3>
              <div className="space-y-3">
                {members.map((member) => (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 p-3 border border-border rounded-lg"
                  >
                    <span className="text-foreground">
                      {member.userName} - {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Tasks</h3>
              </div>
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <p className="text-muted-foreground">No tasks yet</p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 border border-border rounded-lg"
                    >
                      <CheckSquare
                        className={`w-5 h-5 mt-0.5 ${
                          task.status === "completed"
                            ? "text-green-500"
                            : task.assigned_to
                            ? "text-blue-500"
                            : "text-muted-foreground"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {task.due_date && (
                            <span>
                              Due:{" "}
                              {new Date(task.due_date).toLocaleDateString()}
                            </span>
                          )}
                          <span>Status: {task.status.replace("_", " ")}</span>
                          {task.assigned_to && (
                            <span>Assigned to: {task.assigned_to}</span>
                          )}
                        </div>
                        {task.status === "open" && (
                          <Button
                            size="sm"
                            className="mt-2"
                            onClick={() => claimTask(task.id)}
                          >
                            Claim Task
                          </Button>
                        )}
                        {task.status === "in_progress" && (
                          <div className="mt-2">
                            <input
                              type="file"
                              onChange={(e) => handleFileUpload(e, task.id)}
                              className="hidden"
                              id={`file-upload-${task.id}`}
                            />
                            <label
                              htmlFor={`file-upload-${task.id}`}
                              className="inline-flex items-center px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
                            >
                              Upload Resource
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface GroupAssignmentsProps {
  groupId: string;
  currentUser: any;
  group: any;
}

function GroupAssignments({
  groupId,
  currentUser,
  group,
}: GroupAssignmentsProps) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [submissionType, setSubmissionType] = useState<"link" | "file">("link");
  const [submissionContent, setSubmissionContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignments();
  }, [groupId]);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_ASSIGNMENT_API_URL}/assignments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setAssignments(data);
      }
    } catch (error) {
      console.error("Failed to fetch assignments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedAssignment) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("submission_type", submissionType);

      if (submissionType === "file" && selectedFile) {
        formData.append("file", selectedFile);
      } else if (submissionType === "link") {
        formData.append("submission_content", submissionContent);
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_ASSIGNMENT_API_URL}/groups/${groupId}/assignments/${selectedAssignment.id}/submit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        alert("Assignment submitted successfully!");
        setShowSubmitDialog(false);
        setSelectedAssignment(null);
        setSubmissionContent("");
        setSelectedFile(null);
      } else {
        const error = await response.json();
        alert(`Failed to submit: ${error.detail}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("Network error during submission");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted rounded w-1/3"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Available Assignments
          </h3>
          {currentUser &&
            group &&
            currentUser.id === group.creator_id &&
            assignments.length > 0 && (
              <Button onClick={() => setShowSubmitDialog(true)}>
                Submit Assignment
              </Button>
            )}
        </div>

        {assignments.length === 0 ? (
          <p className="text-muted-foreground">
            No assignments have been created yet.
          </p>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="border border-border rounded-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">
                      {assignment.title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {assignment.description}
                    </p>
                    {assignment.due_date && (
                      <p className="text-sm text-orange-600 mt-2">
                        Due:{" "}
                        {new Date(assignment.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Created{" "}
                    {new Date(assignment.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Submit Assignment Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Assignment</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="assignment-select">Select Assignment</Label>
              <select
                id="assignment-select"
                className="w-full mt-1 p-2 border border-border rounded-md"
                value={selectedAssignment?.id || ""}
                onChange={(e) => {
                  const assignment = assignments.find(
                    (a) => a.id === e.target.value
                  );
                  setSelectedAssignment(assignment);
                }}
              >
                <option value="">Choose an assignment...</option>
                {assignments.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Submission Type</Label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="submissionType"
                    value="link"
                    checked={submissionType === "link"}
                    onChange={(e) =>
                      setSubmissionType(e.target.value as "link")
                    }
                  />
                  Link
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="submissionType"
                    value="file"
                    checked={submissionType === "file"}
                    onChange={(e) =>
                      setSubmissionType(e.target.value as "file")
                    }
                  />
                  File
                </label>
              </div>
            </div>

            {submissionType === "link" ? (
              <div>
                <Label htmlFor="url">URL</Label>
                <input
                  id="url"
                  type="url"
                  className="w-full mt-1 p-2 border border-border rounded-md"
                  placeholder="https://..."
                  value={submissionContent}
                  onChange={(e) => setSubmissionContent(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <Label htmlFor="file">File</Label>
                <input
                  id="file"
                  type="file"
                  className="w-full mt-1 p-2 border border-border rounded-md"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowSubmitDialog(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={
                !selectedAssignment ||
                submitting ||
                (submissionType === "link" && !submissionContent) ||
                (submissionType === "file" && !selectedFile)
              }
            >
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
