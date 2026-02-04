"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import Link from "next/link";

export default function CreateGroup() {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    privacy: "private",
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href="/student/groups/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">
          Create New Group
        </h1>

        <Card className="p-8">
          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Group Name
              </label>
              <Input
                placeholder="e.g., Web Development Team"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Description
              </label>
              <textarea
                placeholder="What is this group about?"
                className="w-full px-4 py-3 border border-border rounded-lg text-foreground bg-background"
                rows={4}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-4">
                Privacy
              </label>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="privacy"
                    value="private"
                    checked={formData.privacy === "private"}
                    onChange={(e) =>
                      setFormData({ ...formData, privacy: e.target.value })
                    }
                  />
                  <div>
                    <p className="font-medium text-foreground">Private</p>
                    <p className="text-sm text-muted-foreground">
                      Only invited members can join
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="privacy"
                    value="public"
                    checked={formData.privacy === "public"}
                    onChange={(e) =>
                      setFormData({ ...formData, privacy: e.target.value })
                    }
                  />
                  <div>
                    <p className="font-medium text-foreground">Public</p>
                    <p className="text-sm text-muted-foreground">
                      Anyone can join with a code
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1">Create Group</Button>
              <Link href="/student/groups/list" className="flex-1">
                <Button variant="outline" className="w-full bg-transparent">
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
