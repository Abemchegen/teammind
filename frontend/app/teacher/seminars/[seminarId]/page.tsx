"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Clock,
  MapPin,
  Link as LinkIcon,
  Edit,
  Save,
  X,
  Users,
} from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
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

export default function TeacherSeminarDetail() {
  const params = useParams();
  const router = useRouter();
  const seminarId = params.seminarId as string;

  const [seminar, setSeminar] = useState<Seminar | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    topic: "",
    description: "",
    location_type: "in_person",
    location: "",
    date: "",
    time: "",
  });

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
        // Initialize edit form with current data
        const seminarDate = new Date(data.seminar_time);
        setEditForm({
          topic: data.topic,
          description: data.description,
          location_type: data.location_type,
          location: data.location,
          date: seminarDate.toISOString().split("T")[0],
          time: seminarDate.toTimeString().slice(0, 5),
        });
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

  const handleEditInputChange = (field: string, value: string) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (
      !editForm.topic.trim() ||
      !editForm.description.trim() ||
      !editForm.location.trim()
    ) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const seminarTime = new Date(
        `${editForm.date}T${editForm.time}`
      ).toISOString();

      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8007/seminars/${seminarId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            topic: editForm.topic.trim(),
            description: editForm.description.trim(),
            location_type: editForm.location_type,
            location: editForm.location.trim(),
            seminar_time: seminarTime,
          }),
        }
      );

      if (response.ok) {
        const updatedSeminar = await response.json();
        setSeminar(updatedSeminar);
        setIsEditing(false);
        alert("Seminar updated successfully!");
      } else {
        const error = await response.json();
        alert(`Failed to update seminar: ${error.detail || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error updating seminar:", error);
      alert("Network error occurred. Please try again.");
    }
  };

  const handleCancel = () => {
    if (seminar) {
      const seminarDate = new Date(seminar.seminar_time);
      setEditForm({
        topic: seminar.topic,
        description: seminar.description,
        location_type: seminar.location_type,
        location: seminar.location,
        date: seminarDate.toISOString().split("T")[0],
        time: seminarDate.toTimeString().slice(0, 5),
      });
    }
    setIsEditing(false);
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
            <Link href="/teacher/seminars/list">
              <Button>Back to Seminars</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const seminarDate = new Date(seminar.seminar_time);
  const isUpcoming = seminarDate > new Date();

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
        <Link href="/teacher/seminars/list">
          <Button variant="ghost" className="mb-4">
            Back to Seminars
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isEditing ? "Edit Seminar" : seminar.topic}
            </h1>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {seminarDate.toLocaleDateString()} at{" "}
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
                  ? "Online"
                  : seminar.location}
              </div>
            </div>
          </div>

          {!isEditing && (
            <Button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Seminar
            </Button>
          )}
        </div>

        {isEditing ? (
          <Card className="p-8">
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Seminar Topic *
                </label>
                <Input
                  value={editForm.topic}
                  onChange={(e) =>
                    handleEditInputChange("topic", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description *
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-border rounded-lg text-foreground bg-background resize-vertical"
                  rows={4}
                  value={editForm.description}
                  onChange={(e) =>
                    handleEditInputChange("description", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-4">
                  Location Type *
                </label>
                <RadioGroup
                  value={editForm.location_type}
                  onValueChange={(value) =>
                    handleEditInputChange("location_type", value)
                  }
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="in_person" id="edit_in_person" />
                    <Label
                      htmlFor="edit_in_person"
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      In Person
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="online" id="edit_online" />
                    <Label
                      htmlFor="edit_online"
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <LinkIcon className="w-4 h-4" />
                      Online
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {editForm.location_type === "online"
                    ? "Meeting Link *"
                    : "Location *"}
                </label>
                <Input
                  value={editForm.location}
                  onChange={(e) =>
                    handleEditInputChange("location", e.target.value)
                  }
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Date *
                  </label>
                  <Input
                    type="date"
                    value={editForm.date}
                    onChange={(e) =>
                      handleEditInputChange("date", e.target.value)
                    }
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Time *
                  </label>
                  <Input
                    type="time"
                    value={editForm.time}
                    onChange={(e) =>
                      handleEditInputChange("time", e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSave}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Description
              </h2>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {seminar.description}
              </p>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Seminar Details
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-foreground mb-2">
                    Date & Time
                  </h3>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>
                      {seminarDate.toLocaleDateString()} at{" "}
                      {seminarDate.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  {isUpcoming && (
                    <p className="text-sm text-green-600 mt-1">
                      Upcoming seminar
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="font-medium text-foreground mb-2">Location</h3>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {seminar.location_type === "online" ? (
                      <LinkIcon className="w-4 h-4" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    <span>
                      {seminar.location_type === "online"
                        ? "Online"
                        : seminar.location}
                    </span>
                  </div>
                  {seminar.location_type === "online" && (
                    <a
                      href={seminar.location}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-sm mt-1 inline-block"
                    >
                      Join Meeting
                    </a>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Attendees
              </h2>
              <p className="text-muted-foreground">
                Attendee management will be available soon.
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
