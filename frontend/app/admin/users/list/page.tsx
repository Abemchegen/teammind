"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Trash2 } from "lucide-react";
import Link from "next/link";

export default function AdminUsersList() {
  const users = [
    {
      id: 1,
      name: "John Doe",
      email: "john@university.edu",
      role: "student",
      joinDate: "Nov 15, 2025",
    },
    {
      id: 2,
      name: "Prof. Smith",
      email: "smith@university.edu",
      role: "teacher",
      joinDate: "Sep 1, 2025",
    },
    {
      id: 3,
      name: "Jane Admin",
      email: "admin@university.edu",
      role: "admin",
      joinDate: "Aug 20, 2025",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Users</h1>

        <div className="mb-6 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-10" />
        </div>

        <div className="space-y-3">
          {users.map((user) => (
            <Link key={user.id} href={`/admin/users/${user.id}`}>
              <Card className="p-6 hover:bg-muted cursor-pointer transition">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {user.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Role</p>
                      <p className="font-semibold text-foreground capitalize">
                        {user.role}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
