"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, BarChart3, AlertTriangle, GraduationCap } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const stats = [
    { icon: Users, label: "Total Users", value: "324", color: "text-blue-500" },
    {
      icon: GraduationCap,
      label: "Active Classes",
      value: "24",
      color: "text-green-500",
    },
    {
      icon: BarChart3,
      label: "Total Assignments",
      value: "156",
      color: "text-purple-500",
    },
    {
      icon: AlertTriangle,
      label: "Reported Issues",
      value: "8",
      color: "text-red-500",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Admin Dashboard
        </h1>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                </div>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stat.value}
                </p>
              </Card>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-4">
              Quick Actions
            </h2>
            <div className="space-y-2">
              <Link href="/admin/users/list">
                <Button
                  variant="outline"
                  className="w-full justify-start bg-transparent"
                >
                  Manage Users
                </Button>
              </Link>
              <Link href="/admin/logs">
                <Button
                  variant="outline"
                  className="w-full justify-start bg-transparent"
                >
                  View System Logs
                </Button>
              </Link>
              <Link href="/admin/analytics">
                <Button
                  variant="outline"
                  className="w-full justify-start bg-transparent"
                >
                  Analytics
                </Button>
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground mb-4">
              System Status
            </h2>
            <Card className="p-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>API Status:</span>
                  <span className="text-emerald-600 font-medium">
                    Operational
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Database:</span>
                  <span className="text-emerald-600 font-medium">Healthy</span>
                </div>
                <div className="flex justify-between">
                  <span>Storage:</span>
                  <span className="text-emerald-600 font-medium">85% Used</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
