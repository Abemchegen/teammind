"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, Clock, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";

interface Assignment {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  due_date?: string;
  created_at: string;
}

interface Group {
  id: string;
  name: string;
  description: string;
  members: number;
}

export default function StudentDashboard() {
  const [userName, setUserName] = useState("Student");
  const [upcomingAssignments, setUpcomingAssignments] = useState<Assignment[]>(
    []
  );
  const [recentGroups, setRecentGroups] = useState<Group[]>([]);
  const [stats, setStats] = useState({
    dueSoon: 0,
    completed: 0,
    activeGroups: 0,
    feedbackWaiting: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Get user info
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setUserName(user.fullName || user.username || "Student");
        }

        // Fetch assignments
        const assignmentsRes = await fetch(
          "http://localhost:8006/assignments",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        let assignments: Assignment[] = [];
        if (assignmentsRes.ok) {
          assignments = await assignmentsRes.json();
        }

        // Fetch groups
        const groupsRes = await fetch("http://localhost:8002/groups/my", {
          headers: { Authorization: `Bearer ${token}` },
        });

        let groups: Group[] = [];
        if (groupsRes.ok) {
          groups = await groupsRes.json();
        }

        // Calculate upcoming assignments (due in next 7 days)
        const now = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(now.getDate() + 7);

        const upcoming = assignments
          .filter((assignment) => {
            if (!assignment.due_date) return false;
            const dueDate = new Date(assignment.due_date);
            return dueDate >= now && dueDate <= nextWeek;
          })
          .slice(0, 5); // Show up to 5

        setUpcomingAssignments(upcoming);
        setRecentGroups(groups.slice(0, 5));

        // Calculate stats
        const dueSoon = assignments.filter((assignment) => {
          if (!assignment.due_date) return false;
          const dueDate = new Date(assignment.due_date);
          return dueDate >= now && dueDate <= nextWeek;
        }).length;

        // For now, we'll set some placeholder values for completed and feedback waiting
        // In a real implementation, you'd fetch submission data
        setStats({
          dueSoon,
          completed: 12, // This would come from submission history
          activeGroups: groups.length,
          feedbackWaiting: 2, // This would come from submissions without grades
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Welcome back, {userName}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening in your courses
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Due Soon</p>
                <p className="text-2xl font-bold text-foreground">
                  {loading ? "..." : stats.dueSoon}
                </p>
              </div>
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground">
                  {loading ? "..." : stats.completed}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Groups</p>
                <p className="text-2xl font-bold text-foreground">
                  {loading ? "..." : stats.activeGroups}
                </p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Feedback Waiting
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {loading ? "..." : stats.feedbackWaiting}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Upcoming Assignments */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                Upcoming Assignments
              </h2>
              <Link href="/student/assignments/list">
                <Button variant="outline">View All</Button>
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingAssignments.length === 0 ? (
                <Card className="p-8 text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    All caught up!
                  </h3>
                  <p className="text-muted-foreground">
                    No assignments due in the next 7 days.
                  </p>
                </Card>
              ) : (
                upcomingAssignments.map((assignment) => (
                  <Link
                    key={assignment.id}
                    href={`/student/assignments/${assignment.id}`}
                  >
                    <Card className="p-4 hover:bg-muted cursor-pointer transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">
                            {assignment.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Assignment
                          </p>
                        </div>
                        <div className="text-sm font-medium text-orange-600">
                          Due{" "}
                          {assignment.due_date
                            ? new Date(assignment.due_date).toLocaleDateString()
                            : "No due date"}
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Recent Groups */}
          <div className="md:col-span-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                Recent Groups
              </h2>
            </div>

            <div className="space-y-3">
              {recentGroups.length === 0 ? (
                <Card className="p-8 text-center">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No groups yet
                  </h3>
                  <p className="text-muted-foreground">
                    Join or create a group to collaborate with others.
                  </p>
                </Card>
              ) : (
                recentGroups.map((group) => (
                  <Link key={group.id} href={`/student/groups/${group.id}`}>
                    <Card className="p-4 hover:bg-muted cursor-pointer transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">
                            {group.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {group.members || 0} members
                          </p>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
