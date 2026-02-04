"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function AdminAnalytics() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Platform Analytics
        </h1>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">User Growth</h3>
            <div className="flex items-end justify-between h-32">
              {[45, 52, 48, 65, 78, 85, 92].map((val, i) => (
                <div key={i} className="flex-1 mx-1">
                  <div
                    className="bg-primary rounded-t"
                    style={{ height: `${(val / 100) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">
              System Performance
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-muted-foreground">CPU Usage</span>
                  <span className="text-foreground font-medium">45%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: "45%" }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-muted-foreground">Memory Usage</span>
                  <span className="text-foreground font-medium">68%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: "68%" }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Platform Metrics
          </h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Daily Active Users</p>
              <p className="text-2xl font-bold text-primary">287</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">
                Assignments Completed
              </p>
              <p className="text-2xl font-bold text-primary">1,248</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Average Session Time</p>
              <p className="text-2xl font-bold text-primary">24m</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
