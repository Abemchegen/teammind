"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getAuthHeaders } from "@/lib/utils";

interface JoinGroupDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onJoin?: () => void;
}

export function JoinGroupDialog({
  open,
  onOpenChange,
  onJoin,
}: JoinGroupDialogProps) {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!joinCode.trim()) {
      setError("Please enter a group code");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8002/groups/join", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ code: joinCode.trim() }),
      });

      if (response.ok) {
        alert("Successfully joined the group!");
        setJoinCode("");
        onOpenChange?.(false);
        onJoin?.();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to join group");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">Join Group</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join a Group</DialogTitle>
          <DialogDescription>
            Enter the group code provided by the group creator
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}
          <Input
            placeholder="Enter group code (e.g., A1B2C3D4)"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            className="text-center text-lg uppercase"
            maxLength={8}
            required
            disabled={loading}
          />

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? "Joining..." : "Join"}
            </Button>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="flex-1 bg-transparent"
                disabled={loading}
              >
                Cancel
              </Button>
            </DialogTrigger>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
