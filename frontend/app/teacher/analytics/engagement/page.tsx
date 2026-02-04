"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, BarChart3 } from "lucide-react"

export default function EngagementAnalytics() {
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Engagement Analytics</h1>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">Average Engagement</h3>
            <div className="flex items-end justify-between h-32">
              {[65, 78, 82, 75, 88, 92].map((val, i) => (
                <div key={i} className="flex-1 mx-1">
                  <div className="bg-primary rounded-t" style={{ height: `${val}%` }} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">Active Students</h3>
            <p className="text-4xl font-bold text-primary mb-2">87%</p>
            <p className="text-sm text-muted-foreground">28 out of 32 students active this week</p>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Engagement Trends
          </h3>
          <p className="text-muted-foreground">Overall engagement is up 12% from last week</p>
        </Card>
      </div>
    </div>
  )
}
