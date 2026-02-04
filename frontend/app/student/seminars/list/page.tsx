"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, Clock, MapPin, Link as LinkIcon, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { handleAuthError, getAuthHeaders } from "@/lib/utils";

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

export default function SeminarsList() {
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchSeminars();
  }, [router]);

  const fetchSeminars = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "null" || token === "undefined") {
        router.push("/auth/login");
        return;
      }

      const response = await fetch("http://localhost:8007/seminars", {
        headers: getAuthHeaders(),
      });

      if (handleAuthError({ status: response.status }, router)) {
        setLoading(false);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setSeminars(data);
      } else {
        setError("Failed to fetch seminars");
      }
    } catch (err) {
      if (!handleAuthError(err, router)) {
        console.error("Error fetching seminars:", err);
        setError("Network error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const isUpcoming = (dateTime: string) => {
    return new Date(dateTime) > new Date();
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

  const upcomingSeminars = seminars.filter((s) => isUpcoming(s.seminar_time));
  const pastSeminars = seminars.filter((s) => !isUpcoming(s.seminar_time));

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
        <h1 className="text-3xl font-bold text-foreground mb-8">Seminars</h1>

        {seminars.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No seminars scheduled
            </h3>
            <p className="text-muted-foreground">
              Check back later for upcoming seminars.
            </p>
          </Card>
        ) : (
          <div className="space-y-8">
            {upcomingSeminars.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-green-600" />
                  Upcoming Seminars
                </h2>
                <div className="space-y-4">
                  {upcomingSeminars.map((seminar) => {
                    const { date, time } = formatDateTime(seminar.seminar_time);
                    return (
                      <Link
                        key={seminar.id}
                        href={`/student/seminars/${seminar.id}`}
                      >
                        <Card className="p-6 hover:bg-muted cursor-pointer transition">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-foreground mb-2">
                                {seminar.topic}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {seminar.description}
                              </p>
                            </div>
                            <div className="text-green-600 text-sm font-medium ml-4">
                              Upcoming
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {date} at {time}
                            </div>
                            <div className="flex items-center gap-1">
                              {seminar.location_type === "online" ? (
                                <LinkIcon className="w-4 h-4" />
                              ) : (
                                <MapPin className="w-4 h-4" />
                              )}
                              {seminar.location_type === "online"
                                ? "Online"
                                : seminar.location}
                            </div>
                          </div>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {pastSeminars.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-gray-600" />
                  Past Seminars
                </h2>
                <div className="space-y-4">
                  {pastSeminars.map((seminar) => {
                    const { date, time } = formatDateTime(seminar.seminar_time);
                    return (
                      <Link
                        key={seminar.id}
                        href={`/student/seminars/${seminar.id}`}
                      >
                        <Card className="p-6 hover:bg-muted cursor-pointer transition opacity-75">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-foreground mb-2">
                                {seminar.topic}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {seminar.description}
                              </p>
                            </div>
                            <div className="text-gray-600 text-sm font-medium ml-4">
                              Completed
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {date} at {time}
                            </div>
                            <div className="flex items-center gap-1">
                              {seminar.location_type === "online" ? (
                                <LinkIcon className="w-4 h-4" />
                              ) : (
                                <MapPin className="w-4 h-4" />
                              )}
                              {seminar.location_type === "online"
                                ? "Online"
                                : seminar.location}
                            </div>
                          </div>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
