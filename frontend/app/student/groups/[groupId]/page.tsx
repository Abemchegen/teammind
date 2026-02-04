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
import { Label } from "@/components/ui/label";
import {
  MessageSquare,
  FileText,
  CheckSquare,
  Mail,
  Link as LinkIcon,
  CheckCircle,
} from "lucide-react";
import { CreateTaskDialog } from "@/components/dialogs/create-task-dialog";
import Link from "next/link";

interface Group {
  id: string;
  name: string;
  description: string;
  creator_id: string;
  join_code: string | null;
  member_count: number;
  created_at: string;
}

interface Member {
  userId: string;
  groupId: string;
  role: string;
  joinedAt: string;
  userName: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  role: string;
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

interface Resource {
  id: string;
  task_id: string;
  uploaded_by: string;
  filename: string;
  original_filename: string;
  file_size: string;
  content_type: string;
  description: string | null;
  uploaded_at: string;
}

export default function GroupDetail() {
  const params = useParams();
  const groupId = params.groupId as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  useEffect(() => {
    fetchGroupDetails();
    fetchGroupMembers();
    fetchTasks();
    fetchResources();
    fetchCurrentUser();
  }, [groupId]);

  const fetchGroupDetails = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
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
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}/members`,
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
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}/tasks`,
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

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem("token");
      // Get all tasks first to get their IDs
      const tasksResponse = await fetch(
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}/tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (tasksResponse.ok) {
        const tasksData = await tasksResponse.json();
        const allResources: Resource[] = [];

        // Fetch resources for each task
        for (const task of tasksData) {
          try {
            const resourcesResponse = await fetch(
              `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/tasks/${task.id}/resources`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            if (resourcesResponse.ok) {
              const taskResources = await resourcesResponse.json();
              allResources.push(...taskResources);
            }
          } catch (err) {
            // Skip this task's resources if there's an error
          }
        }

        setResources(allResources);
      }
    } catch (err) {
      // Resources fetch failure doesn't block the page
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

  const updateGroupSettings = async (name: string, description: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, description }),
        }
      );
      if (response.ok) {
        const updatedGroup = await response.json();
        setGroup(updatedGroup);
        alert("Group settings updated successfully!");
      } else {
        alert("Failed to update group settings");
      }
    } catch (err) {
      console.error("Update error:", err);
      alert("Network error during update");
    }
  };

  const deleteGroup = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this group? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_GROUP_API_URL}/groups/${groupId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        alert("Group deleted successfully!");
        window.location.href = "/student/groups/list";
      } else {
        alert("Failed to delete group");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Network error during deletion");
    }
  };

  const leaveGroup = async () => {
    if (!confirm("Are you sure you want to leave this group?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8002/groups/${groupId}/leave`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        alert("You have left the group!");
        window.location.href = "/student/groups/list";
      } else {
        alert("Failed to leave group");
      }
    } catch (err) {
      console.error("Leave error:", err);
      alert("Network error");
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
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/tasks/${taskId}/resources`,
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
        fetchResources(); // Refresh resources
      } else {
        alert("Failed to upload resource");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Network error during upload");
    }
  };

  const downloadResource = async (resourceId: string, filename: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources/${resourceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert("Failed to download resource");
      }
    } catch (err) {
      console.error("Download error:", err);
      alert("Network error during download");
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error || !group)
    return <div className="p-6 text-red-500">{error || "Group not found"}</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Link href="/student/groups/list">
        <Button variant="ghost">Back</Button>
      </Link>

      <h1 className="text-3xl font-bold text-foreground mt-4 mb-2">
        {group.name}
      </h1>
      <p className="text-muted-foreground mb-8">{group.description}</p>

      <div className="space-y-6">
        <Tabs defaultValue="overview">
          <TabsList className="mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                About This Group
              </h3>
              <p className="text-muted-foreground mb-6">
                {group.description || "No description available."}
              </p>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-medium text-foreground mb-2">
                  Group Join Code:
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-lg text-primary">
                    {group.join_code || "Not available"}
                  </p>
                  {group.join_code && (
                    <Button
                      size="sm"
                      onClick={() =>
                        navigator.clipboard.writeText(group.join_code!)
                      }
                    >
                      Copy
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="members">
            <div className="grid gap-4">
              {members.map((member) => (
                <Card key={member.userId} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/20" />
                      <div>
                        <p className="font-semibold text-foreground">
                          {member.userName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-primary capitalize">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tasks">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Tasks</h3>
                {currentUser &&
                  group &&
                  (() => {
                    // Find current user's membership in this group
                    const membership = members.find(
                      (m) => m.userId === currentUser.id
                    );
                    const isOwner = currentUser.id === group.creator_id;
                    const isAdmin = membership && membership.role === "admin";
                    if (isOwner || isAdmin) {
                      return (
                        <CreateTaskDialog
                          open={createTaskOpen}
                          onOpenChange={setCreateTaskOpen}
                          onSuccess={fetchTasks}
                          groupId={groupId}
                        />
                      );
                    }
                    return null;
                  })()}
              </div>
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <p className="text-muted-foreground">No tasks yet</p>
                ) : (
                  tasks.map((task) => {
                    // All members see all tasks. Only claimer sees upload. Only show claim if open and unassigned.
                    const canClaim =
                      task.status === "open" &&
                      currentUser &&
                      !task.assigned_to;
                    const canUpload =
                      task.status === "in_progress" &&
                      currentUser &&
                      task.assigned_to === currentUser.id;
                    // Get the user name for the claimed user from members
                    const claimedMember = task.assigned_to
                      ? members.find((m) => m.userId === task.assigned_to)
                      : null;
                    return (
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
                              <span>
                                Claimed by:{" "}
                                {claimedMember?.userName || task.assigned_to}
                              </span>
                            )}
                          </div>
                          {/* Only show claim button if open and unassigned */}
                          {canClaim && (
                            <Button
                              size="sm"
                              className="mt-2"
                              onClick={() => claimTask(task.id)}
                            >
                              Claim Task
                            </Button>
                          )}
                          {/* Only show upload button to the claimer */}
                          {canUpload && (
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
                    );
                  })
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="resources">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Shared Resources
              </h3>
              <div className="space-y-3">
                {resources.length === 0 ? (
                  <p className="text-muted-foreground">
                    No resources uploaded yet
                  </p>
                ) : (
                  resources.map((resource) => (
                    <div
                      key={resource.id}
                      className="flex items-center gap-3 p-3 border border-border rounded-lg hover:bg-muted cursor-pointer"
                      onClick={() =>
                        downloadResource(
                          resource.id,
                          resource.original_filename
                        )
                      }
                    >
                      <FileText className="w-5 h-5 text-primary" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {resource.original_filename}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {resource.content_type} •{" "}
                          {(parseInt(resource.file_size) / 1024).toFixed(1)} KB
                          • Uploaded{" "}
                          {new Date(resource.uploaded_at).toLocaleDateString()}
                        </p>
                        {resource.description && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {resource.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="assignments">
            <GroupAssignments
              groupId={groupId}
              currentUser={currentUser}
              group={group}
              members={members}
            />
          </TabsContent>

          <TabsContent value="submissions">
            <GroupSubmissions
              groupId={groupId}
              currentUser={currentUser}
              group={group}
            />
          </TabsContent>

          <TabsContent value="settings">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Group Settings
              </h3>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    currentUser &&
                    group &&
                    currentUser.id === group.creator_id
                  ) {
                    const name = (e.target as any).groupName.value;
                    const description = (e.target as any).groupDescription
                      .value;
                    updateGroupSettings(name, description);
                  }
                }}
              >
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Group Name
                  </label>
                  <input
                    name="groupName"
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm text-foreground bg-background"
                    defaultValue={group?.name}
                    disabled={
                      !currentUser || currentUser.id !== group?.creator_id
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description
                  </label>
                  <textarea
                    name="groupDescription"
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm text-foreground bg-background"
                    defaultValue={group?.description}
                    disabled={
                      !currentUser || currentUser.id !== group?.creator_id
                    }
                    rows={3}
                  />
                </div>
                {currentUser &&
                  group &&
                  currentUser.id === group.creator_id && (
                    <Button type="submit" className="mt-2">
                      Save Changes
                    </Button>
                  )}
              </form>
              <div className="mt-8 flex flex-col gap-2">
                {currentUser && group && currentUser.id === group.creator_id ? (
                  <Button variant="destructive" onClick={deleteGroup}>
                    Delete Group
                  </Button>
                ) : (
                  <Button variant="outline" onClick={leaveGroup}>
                    Leave Group
                  </Button>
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
  members: Member[];
}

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

function GroupAssignments({
  groupId,
  currentUser,
  group,
  members,
}: GroupAssignmentsProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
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

        // Fetch submission status for each assignment
        const submissionPromises = data.map(async (assignment: Assignment) => {
          try {
            const submissionResponse = await fetch(
              `${process.env.NEXT_PUBLIC_ASSIGNMENT_API_URL}/assignments/${assignment.id}/my-submission`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            if (submissionResponse.ok) {
              const submission = await submissionResponse.json();
              return { assignmentId: assignment.id, submission };
            }
          } catch (error) {
            // No submission found
          }
          return { assignmentId: assignment.id, submission: null };
        });

        const submissionResults = await Promise.all(submissionPromises);
        const submissionsMap: Record<string, Submission> = {};
        submissionResults.forEach(({ assignmentId, submission }) => {
          if (submission) {
            submissionsMap[assignmentId] = submission;
          }
        });
        setSubmissions(submissionsMap);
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
            members.some((m) => m.userId === currentUser.id) &&
            assignments.some((assignment) => !submissions[assignment.id]) && (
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
            {assignments.map((assignment) => {
              const submission = submissions[assignment.id];
              const isSubmitted = !!submission;
              const isGraded =
                submission?.grade !== undefined && submission?.grade !== null;

              return (
                <div
                  key={assignment.id}
                  className="border border-border rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">
                          {assignment.title}
                        </h4>
                        {isSubmitted && (
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              isGraded
                                ? "bg-green-100 text-green-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {isGraded ? "Graded" : "Submitted"}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {assignment.description}
                      </p>
                      {assignment.due_date && (
                        <p className="text-sm text-orange-600 mt-2">
                          Due:{" "}
                          {new Date(assignment.due_date).toLocaleDateString()}
                        </p>
                      )}
                      {isSubmitted && (
                        <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="text-sm">
                              <p className="font-medium">
                                {submission.group_id
                                  ? "Group Submission"
                                  : "Your Submission"}
                              </p>
                              <p className="text-muted-foreground">
                                Submitted on{" "}
                                {new Date(
                                  submission.submitted_at
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              {isGraded ? (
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
                          {submission.feedback && (
                            <div className="mt-2 p-2 bg-background rounded border-l-4 border-primary">
                              <p className="text-sm font-medium mb-1">
                                Feedback:
                              </p>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {submission.feedback}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground ml-4">
                      Created{" "}
                      {new Date(assignment.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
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
                  setSelectedAssignment(assignment!);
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

interface GroupSubmissionsProps {
  groupId: string;
  currentUser: any;
  group: any;
}

function GroupSubmissions({
  groupId,
  currentUser,
  group,
}: GroupSubmissionsProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] =
    useState<Submission | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchGroupSubmissions();
  }, [groupId]);

  const fetchGroupSubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      // Get all assignments first to get their details
      const assignmentsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_ASSIGNMENT_API_URL}/assignments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (assignmentsResponse.ok) {
        const assignmentsData = await assignmentsResponse.json();
        setAssignments(assignmentsData);

        // Get all user submissions (individual and group)
        const submissionsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_ASSIGNMENT_API_URL}/my-submissions`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (submissionsResponse.ok) {
          const allSubmissions = await submissionsResponse.json();

          // Filter to only group submissions for this group
          const groupSubmissions = allSubmissions
            .filter((submission: Submission) => submission.group_id === groupId)
            .map((submission: Submission) => {
              // Find the assignment details
              const assignment = assignmentsData.find(
                (a: Assignment) => a.id === submission.assignment_id
              );
              return {
                ...submission,
                assignment_title: assignment?.title || "Unknown Assignment",
                assignment_description: assignment?.description || "",
                due_date: assignment?.due_date,
              };
            });

          setSubmissions(groupSubmissions);
        }
      }
    } catch (error) {
      console.error("Failed to fetch group submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmissionClick = (submission: Submission) => {
    setSelectedSubmission(submission);
    setShowDetails(true);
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
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Group Submissions
        </h3>

        {submissions.length === 0 ? (
          <p className="text-muted-foreground">
            No submissions have been made yet.
          </p>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="border border-border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleSubmissionClick(submission)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">
                      {(submission as any).assignment_title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {(submission as any).assignment_description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="text-muted-foreground">
                        Submitted:{" "}
                        {new Date(submission.submitted_at).toLocaleDateString()}
                      </span>
                      {submission.grade ? (
                        <span className="text-green-600 font-semibold">
                          Grade: {submission.grade}
                        </span>
                      ) : (
                        <span className="text-orange-600">Pending Review</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        submission.grade
                          ? "bg-green-100 text-green-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {submission.grade ? "Graded" : "Submitted"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Submission Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg text-foreground">
                  {(selectedSubmission as any).assignment_title}
                </h3>
                <p className="text-muted-foreground mt-1">
                  {(selectedSubmission as any).assignment_description}
                </p>
                {(selectedSubmission as any).due_date && (
                  <p className="text-sm text-orange-600 mt-2">
                    Due:{" "}
                    {new Date(
                      (selectedSubmission as any).due_date
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-foreground mb-3">
                  Submission
                </h4>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    {selectedSubmission.submission_type === "link" ? (
                      <LinkIcon className="w-5 h-5 text-blue-500" />
                    ) : (
                      <FileText className="w-5 h-5 text-green-500" />
                    )}
                    <div>
                      <p className="font-medium text-sm">
                        {selectedSubmission.submission_type === "link"
                          ? "Link Submission"
                          : "File Submission"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Submitted on{" "}
                        {new Date(
                          selectedSubmission.submitted_at
                        ).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {selectedSubmission.submission_type === "link" ? (
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">
                        Submitted Link:
                      </p>
                      <a
                        href={selectedSubmission.submission_content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline break-all"
                      >
                        {selectedSubmission.submission_content}
                      </a>
                    </div>
                  ) : (
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">
                        Submitted File:
                      </p>
                      <a
                        href={`http://localhost:8006/submissions/files/${selectedSubmission.submission_content
                          .split("\\")
                          .pop()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Download submission file
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-foreground mb-3">
                  Grade & Feedback
                </h4>
                {selectedSubmission.grade ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-semibold text-lg">
                        Grade: {selectedSubmission.grade}
                      </span>
                    </div>
                    {selectedSubmission.feedback && (
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-2">
                          Teacher Feedback:
                        </p>
                        <p className="text-sm whitespace-pre-wrap">
                          {selectedSubmission.feedback}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-sm text-orange-800">
                      This submission is still pending review from the teacher.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
