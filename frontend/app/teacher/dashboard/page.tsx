"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  Plus,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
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

interface Seminar {
  id: string;
  topic: string;
  description: string;
  teacher_id: string;
  location_type: string;
  location: string;
  seminar_time: string;
  created_at: string;
}

export default function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    assignments: 0,
    avgCompletion: 0,
  });
  const [classes, setClasses] = useState<Group[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [atRiskStudents, setAtRiskStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Fetch assignments
        const assignmentsRes = await fetch(
          "http://localhost:8006/assignments",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        let assignmentsData: Assignment[] = [];
        if (assignmentsRes.ok) {
          assignmentsData = await assignmentsRes.json();
          setAssignments(assignmentsData);
        }

        // Fetch groups (classes)
        const groupsRes = await fetch("http://localhost:8002/groups", {
          headers: { Authorization: `Bearer ${token}` },
        });

        let groupsData: Group[] = [];
        if (groupsRes.ok) {
          groupsData = await groupsRes.json();
          setClasses(groupsData);
        }

        // Fetch seminars
        const seminarsRes = await fetch("http://localhost:8007/seminars", {
          headers: { Authorization: `Bearer ${token}` },
        });

        let seminarsData: Seminar[] = [];
        if (seminarsRes.ok) {
          seminarsData = await seminarsRes.json();
          setSeminars(seminarsData);
        }

        // Calculate stats
        const totalStudents = groupsData.reduce(
          (sum, group) => sum + (group.members || 0),
          0
        );
        const assignmentsCount = assignmentsData.length;
        const seminarsCount = seminarsData.length;

        // For now, we'll use placeholder values for completion rate
        // In a real implementation, you'd calculate this from submission data
        const avgCompletion = 100;

        setStats({
          totalStudents,
          assignments: assignmentsCount,
          avgCompletion,
        });

        // Set at-risk students (placeholder for now)
        setAtRiskStudents([]);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statsDisplay = [
    {
      icon: Users,
      label: "Total Groups",
      value: loading ? "..." : `${classes.length}`,
      // change: loading ? "" : ``,
    },
    {
      icon: FileText,
      label: "Assignments",
      value: loading ? "..." : stats.assignments.toString(),
      // change: loading ? "" : `${seminars.length} seminars`,
    },
    {
      icon: TrendingUp,
      label: "Avg. Completion",
      value: loading ? "..." : `${stats.avgCompletion}%`,
      // change: loading ? "" : "based on submissions",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Teacher Dashboard
          </h1>
          <p className="text-muted-foreground">
            Overview of your classes, assignments, and student progress
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          {statsDisplay.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-6 flex-row items-center">
                <Icon className="w-8 h-8 text-primary" />
                <p className="text-sm text-muted-foreground mt-2">
                  {stat.label} {stat.value}
                </p>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Classes */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">
                  Student Groups
                </h2>
                {/* <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  New Class
                </Button> */}
              </div>
              <div className="space-y-3">
                {classes.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      No Groups yet
                    </h3>
                    <p className="text-muted-foreground">
                      Create your first group to get started.
                    </p>
                  </Card>
                ) : (
                  classes.map((cls) => (
                    <Link key={cls.id} href={`/teacher/groups/${cls.id}`}>
                      <Card className="p-6 m-2 hover:border-primary transition cursor-pointer">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-foreground text-lg">
                              {cls.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {cls.members || 0} students • {assignments.length}{" "}
                              assignments
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">
                              Avg. Score
                            </p>
                            <p className="text-2xl font-bold text-primary">
                              85%
                            </p>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: "85%" }}
                          />
                        </div>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* At-Risk Students */}
            <div>
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                {/* <AlertCircle className="w-5 h-5 text-destructive" /> */}
                Students Needing Support
              </h2>
              <div className="space-y-3">
                {atRiskStudents.length === 0 ? (
                  <Card className="p-8 text-center border-green-200 bg-green-50">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      All students are doing well!
                    </h3>
                    <p className="text-green-700">
                      No students currently need additional support.
                    </p>
                  </Card>
                ) : (
                  atRiskStudents.map((student) => (
                    <Card
                      key={student.id}
                      className="p-4 border-destructive/30 bg-destructive/5"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {student.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {student.class}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Last submission: {student.lastSubmission}
                          </p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-destructive">
                            {student.avgScore}%
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-primary/10 to-primary/5 border-primary/20">
              <h3 className="font-semibold text-foreground mb-4">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Link href="/teacher/assignments/list">
                  <Button className="w-full justify-start" variant="ghost">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Assignment
                  </Button>
                </Link>
                <Link href="/teacher/seminars/schedule">
                  <Button className="w-full justify-start" variant="ghost">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Schedule Seminar
                  </Button>
                </Link>
                {/* <Link href="/teacher/groups">
                  <Button className="w-full justify-start" variant="ghost">
                    <Users className="w-4 h-4 mr-2" />
                    Manage Groups
                  </Button>
                </Link> */}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
