"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { BookOpen, Settings, Lock, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function Security() {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePasswordChange = async () => {
    if (!passwordData.current || !passwordData.new || !passwordData.confirm) {
      setError("All fields are required");
      return;
    }

    if (passwordData.new !== passwordData.confirm) {
      setError("New passwords do not match");
      return;
    }

    if (passwordData.new.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setError("User not found");
        return;
      }

      const user = JSON.parse(storedUser);
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8001/users/${user.id}/password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            current_password: passwordData.current,
            new_password: passwordData.new,
          }),
        }
      );

      if (response.ok) {
        alert("Password changed successfully!");
        setPasswordData({ current: "", new: "", confirm: "" });
        setShowPasswordForm(false);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to change password");
      }
    } catch (err) {
      setError("Network error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">TeamMind</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Profile Settings
        </h1>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-1">
            <nav className="space-y-2">
              <Link href="/profile/settings">
                <Button variant="ghost" className="w-full justify-start">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Settings
                  </div>
                </Button>
              </Link>

              <Link href="/profile/security">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  asChild
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Security
                  </div>
                </Button>
              </Link>
            </nav>
          </div>

          <div className="md:col-span-3 space-y-6">
            {/* Change Password */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">
                  Change Password
                </h2>
                <Button
                  variant="outline"
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                  {showPasswordForm ? "Cancel" : "Change"}
                </Button>
              </div>

              {showPasswordForm && (
                <div className="space-y-4">
                  {error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-destructive" />
                      <span className="text-sm text-destructive">{error}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Current Password
                    </label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.current}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          current: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      New Password
                    </label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.new}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          new: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Confirm Password
                    </label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.confirm}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirm: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handlePasswordChange}
                    disabled={loading}
                  >
                    {loading ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              )}
            </Card>

            {/* Two-Factor Authentication */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Two-Factor Authentication
              </h2>
              <p className="text-muted-foreground mb-4">
                Add an extra layer of security to your account
              </p>
              <Button>Enable 2FA</Button>
            </Card>

            {/* Active Sessions */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Active Sessions
              </h2>
              <div className="space-y-3">
                <div className="p-3 border border-border rounded-lg flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">
                      Chrome - Windows
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Last active: 2 hours ago
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    Sign out
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
