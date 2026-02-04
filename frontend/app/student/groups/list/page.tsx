"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";
import { CreateGroupDialog } from "@/components/dialogs/create-group-dialog";
import { JoinGroupDialog } from "@/components/dialogs/join-group-dialog";
import Link from "next/link";

interface Group {
  id: string;
  name: string;
  description: string;
  creator_id: string;
  join_code: string | null;
  member_count: number;
  created_at: string;
}

export default function GroupsList() {
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8002/groups/my", {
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

  const filteredGroups = groups.filter(
    (group) =>
      group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (group.description &&
        group.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Groups</h1>
        <div className="flex gap-3">
          <CreateGroupDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            onSuccess={fetchGroups}
          />
          <JoinGroupDialog
            open={joinOpen}
            onOpenChange={setJoinOpen}
            onJoin={fetchGroups}
          />
        </div>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search groups..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {filteredGroups.length === 0 ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">
            {searchTerm
              ? "No groups match your search."
              : "No groups available."}
          </p>
        ) : (
          filteredGroups.map((group) => (
            <Link key={group.id} href={`/student/groups/${group.id}`}>
              <Card className="p-6 hover:bg-muted cursor-pointer transition">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {group.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {group.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  {group.member_count} members
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
