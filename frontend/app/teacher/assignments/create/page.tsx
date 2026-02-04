"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CreateAssignment() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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

      const response = await fetch("http://localhost:8006/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const newAssignment = await response.json();
        alert("Assignment created successfully!");
        router.push(`/teacher/assignments/${newAssignment.id}`);
      } else {
        const error = await response.json();
        alert(
          `Failed to create assignment: ${error.detail || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error creating assignment:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href="/teacher/assignments/list">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignments
          </Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mb-8">
          Create New Assignment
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
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Create Assignment
                  </>
                )}
              </Button>
              <Link href="/teacher/assignments/list" className="flex-1">
                <Button variant="outline" type="button" className="w-full">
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
