"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";
import Link from "next/link";

interface Group {
  id: string;
  name: string;
  description: string;
  creator_id: string;
  created_at: string;
  member_count: number;
}

export default function TeacherGroupsList() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8002/groups", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      } else {
        setError("Failed to load groups");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-background px-6 py-8">Loading...</div>
    );
  if (error)
    return (
      <div className="min-h-screen bg-background px-6 py-8 text-red-500">
        {error}
      </div>
    );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Student Groups
        </h1>

        <div className="grid md:grid-cols-2 gap-6">
          {groups.map((group) => (
            <Link key={group.id} href={`/teacher/groups/${group.id}`}>
              <Card className="p-6 hover:bg-muted cursor-pointer transition">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {group.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {group.description}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  {group.member_count}{" "}
                  {group.member_count === 1 ? "member" : "members"}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
