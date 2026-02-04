"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { BookOpen, MapPin, Link as LinkIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ScheduleSeminar() {
  const [formData, setFormData] = useState({
    topic: "",
    description: "",
    location_type: "in_person",
    location: "",
    date: "",
    time: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.topic.trim() ||
      !formData.description.trim() ||
      !formData.date ||
      !formData.time
    ) {
      alert("Please fill in all required fields");
      return;
    }

    if (!formData.location.trim()) {
      alert("Please provide a location");
      return;
    }

    setLoading(true);

    try {
      // Combine date and time into a datetime string
      const seminarTime = new Date(
        `${formData.date}T${formData.time}`
      ).toISOString();

      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch("http://localhost:8007/seminars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          topic: formData.topic.trim(),
          description: formData.description.trim(),
          location_type: formData.location_type,
          location: formData.location.trim(),
          seminar_time: seminarTime,
        }),
      });

      if (response.ok) {
        alert("Seminar scheduled successfully!");
        router.push("/teacher/seminars/list");
      } else {
        const error = await response.json();
        alert(`Failed to schedule seminar: ${error.detail || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error scheduling seminar:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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

      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href="/teacher/seminars/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">
          Schedule Seminar
        </h1>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Seminar Topic *
              </label>
              <Input
                placeholder="e.g., Advanced React Patterns"
                value={formData.topic}
                onChange={(e) => handleInputChange("topic", e.target.value)}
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
                placeholder="Provide details about the seminar topic, what attendees will learn, etc."
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-4">
                Location Type *
              </label>
              <RadioGroup
                value={formData.location_type}
                onValueChange={(value) =>
                  handleInputChange("location_type", value)
                }
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="in_person" id="in_person" />
                  <Label
                    htmlFor="in_person"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" />
                    In Person
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="online" id="online" />
                  <Label
                    htmlFor="online"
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
                {formData.location_type === "online"
                  ? "Meeting Link *"
                  : "Location *"}
              </label>
              <Input
                placeholder={
                  formData.location_type === "online"
                    ? "e.g., https://meet.google.com/abc-defg-hij"
                    : "e.g., Room 301, Main Building"
                }
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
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
                  value={formData.date}
                  onChange={(e) => handleInputChange("date", e.target.value)}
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
                  value={formData.time}
                  onChange={(e) => handleInputChange("time", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Scheduling..." : "Schedule Seminar"}
              </Button>
              <Link href="/teacher/seminars/list" className="flex-1">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                >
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
