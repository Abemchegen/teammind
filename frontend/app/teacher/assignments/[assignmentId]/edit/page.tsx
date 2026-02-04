"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookOpen, ArrowLeft, Save } from "lucide-react";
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

export default function EditAssignment() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.assignmentId as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchAssignment();
  }, [assignmentId]);

  const fetchAssignment = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8006/assignments/${assignmentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const assignment: Assignment = await response.json();
        setTitle(assignment.title);
        setDescription(assignment.description);
        if (assignment.due_date) {
          setDueDate(new Date(assignment.due_date).toISOString().slice(0, 16));
        }
      } else if (response.status === 404) {
        alert("Assignment not found");
        router.push("/teacher/assignments/list");
      } else {
        alert("Failed to load assignment");
        router.push("/teacher/assignments/list");
      }
    } catch (error) {
      console.error("Error fetching assignment:", error);
      alert("Network error occurred");
      router.push("/teacher/assignments/list");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const requestData: any = {
        title: title.trim(),
        description: description.trim(),
      };

      if (dueDate) {
        requestData.due_date = new Date(dueDate).toISOString();
      }

      const response = await fetch(
        `http://localhost:8006/assignments/${assignmentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(requestData),
        }
      );

      if (response.ok) {
        alert("Assignment updated successfully!");
        router.push(`/teacher/assignments/${assignmentId}`);
      } else {
        const error = await response.json();
        alert(
          `Failed to update assignment: ${error.detail || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error updating assignment:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href={`/teacher/assignments/${assignmentId}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignment
          </Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mb-8">
          Edit Assignment
        </h1>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label
                htmlFor="title"
                className="text-sm font-medium text-foreground"
              >
                Assignment Title *
              </Label>
              <Input
                id="title"
                type="text"
                placeholder="Enter assignment title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2"
                required
              />
            </div>

            <div>
              <Label
                htmlFor="description"
                className="text-sm font-medium text-foreground"
              >
                Description *
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the assignment requirements, objectives, and any specific instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-2 min-h-32"
                required
              />
            </div>

            <div>
              <Label
                htmlFor="dueDate"
                className="text-sm font-medium text-foreground"
              >
                Due Date (Optional)
              </Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Set a deadline for the assignment
              </p>
            </div>

            <div className="flex gap-4 pt-6 border-t border-border">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Assignment
                  </>
                )}
              </Button>
              <Link href={`/teacher/assignments/${assignmentId}`}>
                <Button variant="outline" type="button" className="flex-1">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
