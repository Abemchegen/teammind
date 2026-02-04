"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BookOpen,
  Clock,
  MapPin,
  Link as LinkIcon,
  ExternalLink,
  Calendar,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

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

export default function StudentSeminarDetail() {
  const params = useParams();
  const router = useRouter();
  const seminarId = params.seminarId as string;

  const [seminar, setSeminar] = useState<Seminar | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSeminar();
  }, [seminarId]);

  const fetchSeminar = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8007/seminars/${seminarId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSeminar(data);
      } else if (response.status === 404) {
        setError("Seminar not found");
      } else {
        setError("Failed to fetch seminar");
      }
    } catch (err) {
      console.error("Error fetching seminar:", err);
      setError("Network error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-center text-muted-foreground mt-4">
            Loading seminar...
          </p>
        </div>
      </div>
    );
  }

  if (error || !seminar) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || "Seminar not found"}</p>
            <Link href="/student/seminars/list">
              <Button>Back to Seminars</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const seminarDate = new Date(seminar.seminar_time);
  const isUpcoming = seminarDate > new Date();
  const isToday = seminarDate.toDateString() === new Date().toDateString();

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

      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href="/student/seminars/list">
          <Button variant="ghost" className="mb-4">
            Back to Seminars
          </Button>
        </Link>

        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {seminar.topic}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <User className="w-4 h-4" />
                <span>Presented by Teacher</span>
              </div>
            </div>
            <div className="text-right ml-4">
              {isUpcoming ? (
                <div className="text-green-600 font-medium">
                  {isToday ? "Today" : "Upcoming"}
                </div>
              ) : (
                <div className="text-gray-600 font-medium">Completed</div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {seminarDate.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {seminarDate.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            <div className="flex items-center gap-1">
              {seminar.location_type === "online" ? (
                <LinkIcon className="w-4 h-4" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
              {seminar.location_type === "online"
                ? "Online Seminar"
                : `In-person: ${seminar.location}`}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                About This Seminar
              </h2>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {seminar.description}
              </p>
            </Card>

            {seminar.location_type === "online" && isUpcoming && (
              <Card className="p-6 border-green-200 bg-green-50">
                <h2 className="text-xl font-semibold text-green-900 mb-4">
                  Join Online
                </h2>
                <p className="text-green-800 mb-4">
                  This seminar will be held online. Click the button below to
                  join the meeting.
                </p>
                <a
                  href={seminar.location}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Join Meeting
                </a>
              </Card>
            )}

            {seminar.location_type === "in_person" && (
              <Card className="p-6 border-blue-200 bg-blue-50">
                <h2 className="text-xl font-semibold text-blue-900 mb-4">
                  Location Details
                </h2>
                <div className="flex items-center gap-2 text-blue-800">
                  <MapPin className="w-4 h-4" />
                  <span>{seminar.location}</span>
                </div>
                <p className="text-blue-700 mt-2 text-sm">
                  Please arrive 10-15 minutes early for seating.
                </p>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                Seminar Info
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="text-foreground font-medium">
                    {seminarDate.toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time:</span>
                  <span className="text-foreground font-medium">
                    {seminarDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="text-foreground font-medium">1 hour</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="text-foreground font-medium capitalize">
                    {seminar.location_type === "online"
                      ? "Online"
                      : "In-person"}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">
                What to Expect
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0"></div>
                  <span>
                    Interactive presentation on {seminar.topic.toLowerCase()}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0"></div>
                  <span>Q&A session with the presenter</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0"></div>
                  <span>Networking opportunities</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0"></div>
                  <span>Take-home materials and resources</span>
                </li>
              </ul>
            </Card>

            {isUpcoming && (
              <Card className="p-6 border-orange-200 bg-orange-50">
                <h3 className="font-semibold text-orange-900 mb-2">Reminder</h3>
                <p className="text-orange-800 text-sm">
                  {isToday
                    ? "This seminar is happening today! Don't forget to join."
                    : `This seminar is scheduled for ${seminarDate.toLocaleDateString()}.`}
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
