"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import Link from "next/link";

export default function JoinGroup() {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8002/groups/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: joinCode.toUpperCase() }),
      });

      if (response.ok) {
        alert("Joined group successfully!");
        window.location.href = "/student/groups/list";
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to join group");
      }
    } catch (err) {
      alert("Network error");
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
        <Link href="/student/groups/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">
          Join a Group
        </h1>

        <Card className="p-8">
          <p className="text-muted-foreground mb-6">
            Enter the group code provided by the group creator
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              placeholder="Enter group code (e.g., ABC123)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="text-center text-lg"
              required
            />

            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Joining..." : "Join Group"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
