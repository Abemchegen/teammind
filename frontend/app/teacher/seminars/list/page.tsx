"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BookOpen,
  Plus,
  Clock,
  MapPin,
  Users,
  Trash2,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Seminar {
  id: string;
  topic: string;
  description: string;
  teacher_id: string;
  location_type: string;
  location: string;
  seminar_time: string;
  created_at: string;
  updated_at: string;
}

export default function TeacherSeminarsList() {
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchSeminars();
  }, []);

  const fetchSeminars = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch("http://localhost:8007/seminars", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSeminars(data);
      } else {
        setError("Failed to fetch seminars");
      }
    } catch (err) {
      console.error("Error fetching seminars:", err);
      setError("Network error occurred");
    } finally {
      setLoading(false);
    }
  };

  const deleteSeminar = async (seminarId: string) => {
    if (!confirm("Are you sure you want to delete this seminar?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8007/seminars/${seminarId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setSeminars(seminars.filter((s) => s.id !== seminarId));
      } else {
        alert("Failed to delete seminar");
      }
    } catch (err) {
      console.error("Error deleting seminar:", err);
      alert("Network error occurred");
    }
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-center text-muted-foreground mt-4">
            Loading seminars...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchSeminars}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">TeamMind</span>
          </div>
          <Button>Logout</Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">My Seminars</h1>
          <Link href="/teacher/seminars/schedule">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Schedule Seminar
            </Button>
          </Link>
        </div>

        {seminars.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No seminars scheduled
            </h3>
            <p className="text-muted-foreground mb-4">
              Create your first seminar to get started.
            </p>
            <Link href="/teacher/seminars/schedule">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Schedule Seminar
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {seminars.map((seminar) => {
              const { date, time } = formatDateTime(seminar.seminar_time);
              return (
                <Card key={seminar.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        {seminar.topic}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {seminar.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {date} at {time}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {seminar.location_type === "online"
                            ? "Online"
                            : seminar.location}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Link href={`/teacher/seminars/${seminar.id}`}>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteSeminar(seminar.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
