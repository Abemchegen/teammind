"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Filter, Calendar, Clock } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

interface Assignment {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  due_date?: string;
  created_at: string;
}

export default function AssignmentsList() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8006/assignments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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

  const filteredAssignments = assignments.filter(
    (assignment) =>
      assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatus = (assignment: Assignment) => {
    const now = new Date();
    const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;

    if (!dueDate) return "no-due-date";

    // Check if student has submitted (this would need to be fetched separately)
    // For now, just show based on due date
    if (now > dueDate) return "overdue";
    if (now.getTime() > dueDate.getTime() - 7 * 24 * 60 * 60 * 1000)
      return "due-soon";
    return "pending";
  };

  const statusColors: Record<string, string> = {
    pending: "text-blue-600 bg-blue-50",
    dueSoon: "text-orange-600 bg-orange-50",
    overdue: "text-red-600 bg-red-50",
    "no-due-date": "text-gray-600 bg-gray-50",
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "due-soon":
        return "Due Soon";
      case "overdue":
        return "Overdue";
      case "no-due-date":
        return "No Due Date";
      default:
        return "Pending";
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Assignments
          </h1>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-4">Assignments</h1>

        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search assignments..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2 bg-transparent"
          >
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {filteredAssignments.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No assignments found</p>
          </div>
        ) : (
          filteredAssignments.map((assignment) => {
            const status = getStatus(assignment);
            return (
              <Link
                key={assignment.id}
                href={`/student/assignments/${assignment.id}`}
              >
                <Card className="p-6 hover:bg-muted cursor-pointer transition">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground text-lg">
                        {assignment.title}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {assignment.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Created{" "}
                          {new Date(assignment.created_at).toLocaleDateString()}
                        </div>
                        {assignment.due_date && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Due{" "}
                            {new Date(assignment.due_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-medium px-3 py-1 rounded capitalize ${statusColors[status]}`}
                      >
                        {getStatusText(status)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
